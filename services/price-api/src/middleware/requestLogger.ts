import { NextFunction, Request, Response } from 'express';
import { logger } from '../logger';
import { getClientIp } from '../utils/helpers';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on('finish', () => {
    logger.request({
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - start,
      ip: getClientIp(req),
    });
  });

  next();
}
