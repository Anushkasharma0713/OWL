import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRouter from './routes/health';
import priceRouter from './routes/price';
import statusRouter from './routes/status';
import { requestLogger } from './middleware/requestLogger';
import { priceRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp(): express.Application {
  const app = express();

  app.use(cors());
  app.use(helmet());
  app.use(express.json());
  app.use(requestLogger);

  app.use('/health', healthRouter);
  app.use('/status', statusRouter);
  app.use('/api/price', priceRateLimiter, priceRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
