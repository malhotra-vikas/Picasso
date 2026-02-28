import type { Request, Response, NextFunction } from 'express';
import { supabaseAnon } from '../config/supabase.js';
import { error } from '../utils/response.js';

export interface AuthenticatedRequest extends Request {
  userId: string;
  userEmail: string;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return error(res, 'Missing or invalid authorization header', 'UNAUTHORIZED', 401);
  }

  const token = authHeader.slice(7);

  const { data, error: authError } = await supabaseAnon.auth.getUser(token);
  if (authError || !data.user) {
    return error(res, 'Invalid or expired token', 'UNAUTHORIZED', 401);
  }

  (req as AuthenticatedRequest).userId = data.user.id;
  (req as AuthenticatedRequest).userEmail = data.user.email ?? '';
  next();
}
