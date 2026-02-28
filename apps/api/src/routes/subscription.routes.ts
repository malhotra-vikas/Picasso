import { Router } from 'express';
import express from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { stripe } from '../config/stripe.js';
import { env } from '../config/env.js';
import {
  getUserProfile,
  updateStripeCustomerId,
  updateUserTier,
  upsertSubscription,
  getUserByStripeCustomerId,
} from '../db/queries/subscriptions.queries.js';
import { success, error } from '../utils/response.js';
import { logger } from '../utils/logger.js';
import { TRIAL_DAYS } from '@picasso/shared';
import type { Tier } from '@picasso/shared';

const router = Router();

// Determine tier from Stripe price ID
function tierFromPriceId(priceId: string): Tier {
  if (priceId === env.STRIPE_PRICE_BIZ_MONTHLY || priceId === env.STRIPE_PRICE_BIZ_YEARLY) {
    return 'business';
  }
  if (priceId === env.STRIPE_PRICE_PRO_MONTHLY || priceId === env.STRIPE_PRICE_PRO_YEARLY) {
    return 'pro';
  }
  return 'free';
}

// Create Checkout Session
router.post('/stripe/checkout', authMiddleware, async (req, res) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const { priceId, successUrl, cancelUrl } = req.body;

    if (!priceId) {
      return error(res, 'Missing priceId', 'VALIDATION_ERROR', 400);
    }

    const profile = await getUserProfile(userId);
    let customerId = profile.stripe_customer_id;

    // Create Stripe customer if needed
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        metadata: { supabase_user_id: userId },
      });
      customerId = customer.id;
      await updateStripeCustomerId(userId, customerId);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_collection: 'always',
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: TRIAL_DAYS,
      },
      success_url: successUrl || `${env.CORS_ORIGINS.split(',')[0]}/success`,
      cancel_url: cancelUrl || `${env.CORS_ORIGINS.split(',')[0]}/cancel`,
    });

    return success(res, { url: session.url });
  } catch (e) {
    logger.error('Checkout session creation failed', { error: (e as Error).message });
    return error(res, (e as Error).message, 'STRIPE_ERROR', 500);
  }
});

// Create Billing Portal Session
router.post('/stripe/portal', authMiddleware, async (req, res) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const profile = await getUserProfile(userId);

    if (!profile.stripe_customer_id) {
      return error(res, 'No billing account found', 'NO_CUSTOMER', 400);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: req.body.returnUrl || env.CORS_ORIGINS.split(',')[0],
    });

    return success(res, { url: session.url });
  } catch (e) {
    return error(res, (e as Error).message, 'STRIPE_ERROR', 500);
  }
});

// Stripe Webhook
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    logger.error('Webhook signature verification failed', { error: (e as Error).message });
    return res.status(400).send(`Webhook Error: ${(e as Error).message}`);
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object as any;
        const customerId = sub.customer as string;
        const user = await getUserByStripeCustomerId(customerId);

        if (user) {
          const tier = tierFromPriceId(sub.items.data[0]?.price?.id);
          const isActive = ['active', 'trialing'].includes(sub.status);

          await upsertSubscription({
            userId: user.id,
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price?.id,
            status: sub.status,
            currentPeriodStart: new Date(sub.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
            cancelAtPeriodEnd: sub.cancel_at_period_end,
            trialStart: sub.trial_start ? new Date(sub.trial_start * 1000).toISOString() : null,
            trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
          });

          if (isActive) {
            await updateUserTier(user.id, tier);
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as any;
        const customerId = sub.customer as string;
        const user = await getUserByStripeCustomerId(customerId);

        if (user) {
          await updateUserTier(user.id, 'free');
          await upsertSubscription({
            userId: user.id,
            stripeSubscriptionId: sub.id,
            stripePriceId: sub.items.data[0]?.price?.id,
            status: 'canceled',
            currentPeriodStart: new Date(sub.current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
            cancelAtPeriodEnd: false,
            trialStart: null,
            trialEnd: null,
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as any;
        logger.warn('Payment failed', { customerId: invoice.customer, invoiceId: invoice.id });
        break;
      }
    }
  } catch (e) {
    logger.error('Webhook handler error', { error: (e as Error).message, eventType: event.type });
  }

  res.json({ received: true });
});

export default router;
