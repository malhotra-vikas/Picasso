import { Router } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { usageMiddleware } from '../middleware/usage.middleware.js';
import { evaluate } from '../services/evaluation.service.js';
import { success, error } from '../utils/response.js';
import { logger } from '../utils/logger.js';

const router = Router();

const evaluateSchema = z.object({
  url: z.string().url(),
  scoringModel: z.enum(['heuristic', 'ai_dom']),
  screenshotBase64: z.string().min(1),
  metrics: z.object({}).passthrough(), // validated at type level
  viewport: z.object({ width: z.number(), height: z.number() }),
});

router.post(
  '/evaluate',
  authMiddleware,
  usageMiddleware as any,
  async (req, res) => {
    try {
      const parsed = evaluateSchema.safeParse(req.body);
      if (!parsed.success) {
        return error(res, 'Invalid request body', 'VALIDATION_ERROR', 400);
      }

      const { url, scoringModel, screenshotBase64, metrics, viewport } = parsed.data;
      const userId = (req as AuthenticatedRequest).userId;

      // Inject viewport into metrics
      (metrics as any).viewport = { ...viewport, devicePixelRatio: 1 };
      (metrics as any).url = url;

      logger.info('Starting evaluation', { url, scoringModel, userId });

      const result = await evaluate(userId, url, scoringModel, metrics as any, screenshotBase64);

      return success(res, result);
    } catch (e) {
      logger.error('Evaluation failed', { error: (e as Error).message });
      return error(res, 'Evaluation failed: ' + (e as Error).message, 'EVALUATION_ERROR', 500);
    }
  }
);

export default router;
