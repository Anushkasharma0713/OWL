import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { logger } from '../logger';

export const priceRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    logger.warn('Rate limit exceeded', { path: '/api/price' });
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded for /api/price',
    });
  },
});
