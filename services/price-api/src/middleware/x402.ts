import { NextFunction, Request, Response } from 'express';
import { config } from '../config';
import { logger } from '../logger';
import { verifyPayment } from '../services/paymentVerifier';

export async function requirePayment(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const payment = req.header('X-Payment');

  if (!payment) {
    logger.warn('Payment missing', { path: req.path, ip: req.ip });

    res.setHeader('X-Payment-Address', config.payment.address);
    res.setHeader('X-Payment-Amount', config.payment.amount);
    res.setHeader('X-Payment-Network', config.payment.network);

    res.status(402).json({
      error: 'Payment Required',
      message: 'Send a valid X-Payment header.',
    });
    return;
  }

  const valid = await verifyPayment(payment);

  if (!valid) {
    res.status(403).json({
      error: 'Invalid payment',
    });
    return;
  }

  logger.payment('Payment verified', { path: req.path });
  next();
}
