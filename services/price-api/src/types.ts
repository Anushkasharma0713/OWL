export interface PriceResponse {
  symbol: string;
  price: number;
  timestamp: number;
  source: 'mock' | 'live' | 'fallback';
}

export interface ErrorResponse {
  error: string;
  message?: string;
  code?: string;
}

export interface ParsedPaymentHeader {
  network: string;
  payeeAddress: string;
  amount: string;
  proofBase64: string;
}

export interface PaymentVerificationResult {
  valid: boolean;
  reason?: string;
  parsed?: ParsedPaymentHeader;
  deployHash?: string;
}

export interface CacheStats {
  enabled: boolean;
  ttlMs: number;
  hasEntry: boolean;
  expiresInMs: number;
}

export interface StatusResponse {
  service: string;
  version: string;
  cache: CacheStats;
  provider: 'mock' | 'live';
  uptime: number;
  healthy: boolean;
}
