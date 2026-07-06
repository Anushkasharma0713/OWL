import { NextFunction, Request, Response } from 'express';
import { logger } from '../logger';
import { AppError } from '../utils/errors';
import { getClientIp } from '../utils/helpers';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    logger.error(err.message, { code: err.code, statusCode: err.statusCode });
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
    return;
  }

  logger.error('Unhandled error', { error: String(err) });
  res.status(500).json({
    error: 'Internal Server Error',
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Not Found' });
}
