import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'price-api',
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

export default router;
