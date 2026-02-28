import { Router } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { getUsage } from '../db/queries/usage.queries.js';
import { getUserProfile } from '../db/queries/subscriptions.queries.js';
import { TIER_LIMITS } from '@picasso/shared';
import type { Tier } from '@picasso/shared';
import { success, error } from '../utils/response.js';

const router = Router();

router.get('/usage', authMiddleware, async (req, res) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const profile = await getUserProfile(userId);
    const tier = (profile.tier ?? 'free') as Tier;
    const limits = TIER_LIMITS[tier];
    const evaluationsUsed = await getUsage(userId);

    const now = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

    return success(res, {
      tier,
      evaluationsUsed,
      evaluationsLimit: limits.evaluationsPerMonth,
      periodStart,
      periodEnd,
    });
  } catch (e) {
    return error(res, (e as Error).message, 'FETCH_ERROR', 500);
  }
});

export default router;
