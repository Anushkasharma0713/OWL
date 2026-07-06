import { config, hasLivePriceProvider } from '../config';
import { logger } from '../logger';
import { MemoryCache } from './cache';
import { fetchLivePriceFromCsprCloud } from './csprCloud';
import { getMockPrice } from './mockPrice';
import { CacheStats, PriceResponse } from '../types';

const cache = new MemoryCache<PriceResponse>(config.cache.ttlMs);
let activeProvider: 'mock' | 'live' = hasLivePriceProvider() ? 'live' : 'mock';

export function getActiveProvider(): 'mock' | 'live' {
  return activeProvider;
}

export function getCacheStats(): CacheStats {
  return cache.stats();
}

export async function getPrice(): Promise<PriceResponse> {
  const cached = cache.get();
  if (cached) {
    logger.debug('Price cache hit');
    return cached;
  }

  let price: PriceResponse;

  if (hasLivePriceProvider()) {
    try {
      price = await fetchLivePriceFromCsprCloud();
      activeProvider = 'live';
    } catch (error) {
      logger.warn('Live price provider failed, falling back to mock', {
        error: String(error),
      });
      price = await getMockPrice();
      activeProvider = 'mock';
    }
  } else {
    price = await getMockPrice();
    activeProvider = 'mock';
  }

  cache.set(price);
  return price;
}

export function clearPriceCache(): void {
  cache.clear();
}
