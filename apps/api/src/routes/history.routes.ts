import { Router } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { getEvaluationById, listEvaluations } from '../db/queries/evaluations.queries.js';
import { success, error } from '../utils/response.js';

const router = Router();

router.get('/evaluations', authMiddleware, async (req, res) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize as string) || 20, 100);

    const { data, total } = await listEvaluations(userId, page, pageSize);

    return success(res, {
      data,
      total,
      page,
      pageSize,
      hasMore: page * pageSize < total,
    });
  } catch (e) {
    return error(res, (e as Error).message, 'FETCH_ERROR', 500);
  }
});

router.get('/evaluations/:id', authMiddleware, async (req, res) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const data = await getEvaluationById(userId, req.params.id as string);

    if (!data) {
      return error(res, 'Evaluation not found', 'NOT_FOUND', 404);
    }

    return success(res, data);
  } catch (e) {
    return error(res, (e as Error).message, 'FETCH_ERROR', 500);
  }
});

export default router;
