import dotenv from 'dotenv';
import {
  DEFAULT_CACHE_TTL_MS,
  DEFAULT_NETWORK,
  DEFAULT_PAYMENT_ADDRESS,
  DEFAULT_PAYMENT_AMOUNT,
  DEFAULT_PORT,
  DEFAULT_RATE_LIMIT_MAX,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
} from './utils/constants';
import { ConfigError } from './utils/errors';

dotenv.config();

function parseIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (Number.isNaN(value) || value < 0) {
    throw new ConfigError(`Invalid ${name}: must be a non-negative integer`);
  }
  return value;
}

function parseLogLevel(value: string | undefined): 'debug' | 'info' | 'warn' | 'error' {
  const level = (value || 'info').toLowerCase();
  if (level === 'debug' || level === 'info' || level === 'warn' || level === 'error') {
    return level;
  }
  throw new ConfigError(`Invalid LOG_LEVEL: ${value}`);
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseIntEnv('PORT', DEFAULT_PORT),
  logLevel: parseLogLevel(process.env.LOG_LEVEL),
  payment: {
    address: process.env.PAYMENT_ADDRESS || DEFAULT_PAYMENT_ADDRESS,
    amount: process.env.PAYMENT_AMOUNT || DEFAULT_PAYMENT_AMOUNT,
    network: process.env.NETWORK || DEFAULT_NETWORK,
  },
  cache: {
    ttlMs: parseIntEnv('CACHE_TTL_MS', DEFAULT_CACHE_TTL_MS),
  },
  rateLimit: {
    windowMs: parseIntEnv('RATE_LIMIT_WINDOW_MS', DEFAULT_RATE_LIMIT_WINDOW_MS),
    max: parseIntEnv('RATE_LIMIT_MAX', DEFAULT_RATE_LIMIT_MAX),
  },
  csprCloud: {
    apiKey: process.env.CSPR_CLOUD_API_KEY || '',
    apiUrl: process.env.CSPR_CLOUD_API_URL || 'https://api.cspr.cloud',
  },
  useMockPrice: process.env.USE_MOCK_PRICE === 'true',
};

export type AppConfig = typeof config;

export function hasLivePriceProvider(): boolean {
  return Boolean(config.csprCloud.apiKey) && !config.useMockPrice;
}
