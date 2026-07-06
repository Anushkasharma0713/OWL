import { PriceResponse } from '../types';

export async function getMockPrice(): Promise<PriceResponse> {
  return {
    symbol: 'CSPR',
    price: 0.0234,
    timestamp: Date.now(),
    source: 'mock',
  };
}
