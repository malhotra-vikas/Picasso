import type { Tier, TierLimits } from '../types/subscription.types.js';

export const TIER_LIMITS: Record<Tier, TierLimits> = {
  free: {
    evaluationsPerMonth: 3,
    scoringModels: ['heuristic'] as const,
    historyRetentionDays: 7,
  },
  pro: {
    evaluationsPerMonth: 100,
    scoringModels: ['heuristic', 'ai_dom'] as const,
    historyRetentionDays: 90,
  },
  business: {
    evaluationsPerMonth: Infinity,
    scoringModels: ['heuristic', 'ai_dom'] as const,
    historyRetentionDays: 365,
    teamMembers: 10,
  },
} as const;

export const TRIAL_DAYS = 5;

export const STRIPE_PRICES = {
  pro: {
    monthly: 'STRIPE_PRICE_PRO_MONTHLY',
    yearly: 'STRIPE_PRICE_PRO_YEARLY',
  },
  business: {
    monthly: 'STRIPE_PRICE_BIZ_MONTHLY',
    yearly: 'STRIPE_PRICE_BIZ_YEARLY',
  },
} as const;
