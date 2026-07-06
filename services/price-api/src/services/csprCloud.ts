import { config } from '../config';
import { logger } from '../logger';
import { PriceResponse } from '../types';
import { PriceProviderError } from '../utils/errors';

interface CsprCloudRateResponse {
  price?: number;
  usd?: number;
  data?: { price?: number; usd?: number };
}

export async function fetchLivePriceFromCsprCloud(): Promise<PriceResponse> {
  const { apiKey, apiUrl } = config.csprCloud;
  if (!apiKey) {
    throw new PriceProviderError('CSPR_CLOUD_API_KEY is not configured');
  }

  const url = `${apiUrl.replace(/\/$/, '')}/market/price/CSPR`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'x-api-key': apiKey,
    },
  });

  if (!response.ok) {
    throw new PriceProviderError(`cspr.cloud responded with ${response.status}`);
  }

  const body = (await response.json()) as CsprCloudRateResponse;
  const price = body.price ?? body.usd ?? body.data?.price ?? body.data?.usd;

  if (typeof price !== 'number' || Number.isNaN(price)) {
    throw new PriceProviderError('cspr.cloud response did not include a numeric price');
  }

  logger.info('Fetched live CSPR price from cspr.cloud', { price });

  return {
    symbol: 'CSPR',
    price,
    timestamp: Date.now(),
    source: 'live',
  };
}
