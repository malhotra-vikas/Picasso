import type { Response } from 'express';

export function success(res: Response, data: unknown, statusCode = 200) {
  return res.status(statusCode).json(data);
}

export function error(res: Response, message: string, code: string, statusCode: number) {
  return res.status(statusCode).json({ error: message, code, statusCode });
}
