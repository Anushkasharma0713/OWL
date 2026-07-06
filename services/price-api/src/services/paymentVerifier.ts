import { ParsedPaymentHeader, PaymentVerificationResult } from '../types';
import { logger } from '../logger';

export function parsePaymentHeader(header: string): ParsedPaymentHeader | null {
  if (!header.startsWith('casper:')) {
    return null;
  }

  const parts = header.split(':');
  if (parts.length < 4) {
    return null;
  }

  const proofBase64 = parts[parts.length - 1];
  const amount = parts[parts.length - 2];
  const payeeAddress = parts.slice(1, -2).join(':');

  if (!payeeAddress || !amount || !proofBase64) {
    return null;
  }

  if (!/^\d+$/.test(amount)) {
    return null;
  }

  return {
    network: 'casper',
    payeeAddress,
    amount,
    proofBase64,
  };
}

function validateProofPayload(proofBase64: string): { valid: boolean; deployHash?: string } {
  try {
    const decoded = Buffer.from(proofBase64, 'base64').toString('utf8');
    const payload = JSON.parse(decoded) as Record<string, unknown>;

    const hasDeployShape =
      payload.header !== undefined &&
      payload.payment !== undefined &&
      payload.session !== undefined &&
      payload.approvals !== undefined;

    const hasTxV1Shape =
      payload.hash !== undefined &&
      payload.payload !== undefined &&
      payload.approvals !== undefined;

    if (!hasDeployShape && !hasTxV1Shape) {
      return { valid: false };
    }

    const deployHash =
      typeof payload.hash === 'string'
        ? payload.hash
        : typeof payload.hash === 'object' && payload.hash !== null
          ? JSON.stringify(payload.hash)
          : undefined;

    return { valid: true, deployHash };
  } catch {
    return { valid: false };
  }
}

export interface PaymentVerifier {
  verify(paymentHeader: string): Promise<PaymentVerificationResult>;
}

class MockPaymentVerifier implements PaymentVerifier {
  async verify(paymentHeader: string): Promise<PaymentVerificationResult> {
    if (!paymentHeader) {
      return { valid: false, reason: 'Missing payment header' };
    }

    const parsed = parsePaymentHeader(paymentHeader);
    if (!parsed) {
      return { valid: false, reason: 'Invalid X-Payment header format' };
    }

    const proofCheck = validateProofPayload(parsed.proofBase64);
    if (!proofCheck.valid) {
      return { valid: false, reason: 'Invalid payment proof payload' };
    }

    logger.payment('Payment header validated (mock verifier)', {
      payeeAddress: parsed.payeeAddress,
      amount: parsed.amount,
      deployHash: proofCheck.deployHash,
    });

    return {
      valid: true,
      parsed,
      deployHash: proofCheck.deployHash,
    };
  }
}

export const paymentVerifier: PaymentVerifier = new MockPaymentVerifier();

export async function verifyPayment(paymentHeader: string): Promise<boolean> {
  const result = await paymentVerifier.verify(paymentHeader);
  return result.valid;
}
