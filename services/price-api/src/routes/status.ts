import { Router } from 'express';
import { SERVICE_NAME, SERVICE_VERSION } from '../utils/constants';
import { getActiveProvider, getCacheStats } from '../services/priceService';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    service: SERVICE_NAME,
    version: SERVICE_VERSION,
    cache: getCacheStats(),
    provider: getActiveProvider(),
    uptime: process.uptime(),
    healthy: true,
  });
});

export default router;
