import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/errors';

export function validatePriceQuery(req: Request, _res: Response, next: NextFunction): void {
  const { symbol } = req.query;

  if (symbol !== undefined && typeof symbol !== 'string') {
    next(new AppError('Invalid query parameter: symbol', 400, 'VALIDATION_ERROR'));
    return;
  }

  if (typeof symbol === 'string' && symbol.toUpperCase() !== 'CSPR') {
    next(new AppError('Only CSPR symbol is supported', 400, 'VALIDATION_ERROR'));
    return;
  }

  next();
}
