export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 500,
    public code = 'INTERNAL_ERROR',
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class PaymentVerificationError extends AppError {
  constructor(message: string) {
    super(message, 403, 'PAYMENT_VERIFICATION_FAILED');
    this.name = 'PaymentVerificationError';
  }
}

export class PriceProviderError extends AppError {
  constructor(message: string) {
    super(message, 502, 'PRICE_PROVIDER_ERROR');
    this.name = 'PriceProviderError';
  }
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}
