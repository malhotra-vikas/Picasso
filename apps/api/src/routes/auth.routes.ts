import { Router } from 'express';
import { supabaseAnon } from '../config/supabase.js';
import { success, error } from '../utils/response.js';

const router = Router();

router.post('/auth/verify', async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken) {
      return error(res, 'Missing accessToken', 'VALIDATION_ERROR', 400);
    }

    const { data, error: authError } = await supabaseAnon.auth.getUser(accessToken);
    if (authError || !data.user) {
      return error(res, 'Invalid token', 'UNAUTHORIZED', 401);
    }

    return success(res, {
      userId: data.user.id,
      email: data.user.email,
      valid: true,
    });
  } catch (e) {
    return error(res, (e as Error).message, 'AUTH_ERROR', 500);
  }
});

export default router;
