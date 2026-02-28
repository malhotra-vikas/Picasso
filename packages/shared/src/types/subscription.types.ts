export type Tier = 'free' | 'pro' | 'business';

export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'past_due'
  | 'unpaid'
  | 'paused';

export interface TierLimits {
  evaluationsPerMonth: number;
  scoringModels: readonly ('heuristic' | 'ai_dom')[];
  historyRetentionDays: number;
  teamMembers?: number;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  stripeCustomerId: string | null;
  tier: Tier;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialStart: string | null;
  trialEnd: string | null;
}

export interface UsageRecord {
  userId: string;
  monthYear: string;
  evaluationCount: number;
}
