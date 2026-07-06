import { createApp } from './app';
import { config } from './config';
import { logger } from './logger';

const app = createApp();

app.listen(config.port, () => {
  logger.startup('Price API running', {
    url: `http://localhost:${config.port}`,
    provider: config.csprCloud.apiKey && !config.useMockPrice ? 'live' : 'mock',
    env: config.env,
  });
});
