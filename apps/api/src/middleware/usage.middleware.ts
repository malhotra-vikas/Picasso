import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from './auth.middleware.js';
import { TIER_LIMITS } from '@picasso/shared';
import type { Tier, ScoringModel } from '@picasso/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { error } from '../utils/response.js';

function getCurrentMonthYear(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function usageMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const userId = req.userId;

  // Get user's tier
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('tier')
    .eq('id', userId)
    .single();

  const tier = (profile?.tier ?? 'free') as Tier;
  const limits = TIER_LIMITS[tier];

  // Check if scoring model is allowed for tier
  const scoringModel = req.body?.scoringModel as ScoringModel | undefined;
  if (scoringModel && !limits.scoringModels.includes(scoringModel)) {
    return error(res, `Scoring model "${scoringModel}" requires a ${tier === 'free' ? 'Pro or Business' : 'Business'} plan`, 'TIER_RESTRICTED', 403);
  }

  // Check monthly evaluation count
  const monthYear = getCurrentMonthYear();
  const { data: usage } = await supabaseAdmin
    .from('usage')
    .select('evaluation_count')
    .eq('user_id', userId)
    .eq('month_year', monthYear)
    .single();

  const currentCount = usage?.evaluation_count ?? 0;
  if (currentCount >= limits.evaluationsPerMonth) {
    return error(res, `Monthly evaluation limit reached (${limits.evaluationsPerMonth}). Upgrade your plan for more.`, 'USAGE_LIMIT', 429);
  }

  next();
}
