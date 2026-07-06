import { Router } from 'express';
import { requirePayment } from '../middleware/x402';
import { validatePriceQuery } from '../middleware/validate';
import { getPrice } from '../services/priceService';
import { asyncHandler } from '../utils/helpers';

const router = Router();

router.get(
  '/',
  validatePriceQuery,
  requirePayment,
  asyncHandler(async (_req, res) => {
    const price = await getPrice();
    res.json(price);
  }),
);

export default router;
