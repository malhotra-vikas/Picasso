import type { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response.js';

const requestCounts = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 30; // per minute per IP

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const key = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = requestCounts.get(key);

  if (!entry || now >= entry.resetAt) {
    requestCounts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }

  entry.count++;
  if (entry.count > MAX_REQUESTS) {
    return error(res, 'Too many requests', 'RATE_LIMITED', 429);
  }

  next();
}
