import { supabaseAdmin } from '../../config/supabase.js';
import type { Tier } from '@picasso/shared';

export async function getUserProfile(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserTier(userId: string, tier: Tier) {
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({ tier, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) throw error;
}

export async function updateStripeCustomerId(userId: string, stripeCustomerId: string) {
  const { error } = await supabaseAdmin
    .from('profiles')
    .update({ stripe_customer_id: stripeCustomerId, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) throw error;
}

export async function upsertSubscription(sub: {
  userId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialStart: string | null;
  trialEnd: string | null;
}) {
  const { error } = await supabaseAdmin
    .from('subscriptions')
    .upsert(
      {
        user_id: sub.userId,
        stripe_subscription_id: sub.stripeSubscriptionId,
        stripe_price_id: sub.stripePriceId,
        status: sub.status,
        current_period_start: sub.currentPeriodStart,
        current_period_end: sub.currentPeriodEnd,
        cancel_at_period_end: sub.cancelAtPeriodEnd,
        trial_start: sub.trialStart,
        trial_end: sub.trialEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'stripe_subscription_id' }
    );

  if (error) throw error;
}

export async function getUserByStripeCustomerId(stripeCustomerId: string) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('stripe_customer_id', stripeCustomerId)
    .single();

  if (error) throw error;
  return data;
}
