import axios from 'axios';
import {
  KeyAlgorithm,
  PrivateKey,
} from 'casper-js-sdk';
import { X402Client, X402PaymentError } from '../agent/x402-client';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('X402Client', () => {
  let client: X402Client;
  let publicKeyHex: string;
  let privateKeyHex: string;
  let payee: string;

  beforeAll(() => {
    const key = PrivateKey.generate(KeyAlgorithm.ED25519);
    publicKeyHex = key.publicKey.toHex();
    privateKeyHex = Buffer.from(key.toBytes()).toString('hex');
    payee = key.publicKey.accountHash().toPrefixedString();
    client = new X402Client(
      privateKeyHex,
      publicKeyHex,
      'http://localhost:7777',
      'casper-test',
      'https://x402.casper.network',
    );
  });

  beforeEach(() => {
    mockedAxios.request.mockReset();
  });

  test('should handle 200 response without payment', async () => {
    mockedAxios.request.mockResolvedValueOnce({
      status: 200,
      data: { price: 0.023 },
      headers: {},
      statusText: 'OK',
      config: {} as never,
    });

    const result = await client.request('https://api.example.com/data');
    expect(result.data).toEqual({ price: 0.023 });
    expect(result.paymentTxHash).toBeUndefined();
    expect(mockedAxios.request).toHaveBeenCalledTimes(1);
  });

  test('should handle 402 and retry with payment proof', async () => {
    const proofSpy = jest.spyOn(client, 'buildPaymentProof');

    mockedAxios.request
      .mockResolvedValueOnce({
        status: 402,
        data: {},
        headers: {
          'x-payment-address': payee,
          'x-payment-amount': '1000000',
          'x-payment-network': 'casper',
        },
        statusText: 'Payment Required',
        config: {} as never,
      })
      .mockResolvedValueOnce({
        status: 200,
        data: { ok: true },
        headers: {},
        statusText: 'OK',
        config: {} as never,
      });

    const result = await client.request('https://api.example.com/paid');
    expect(proofSpy).toHaveBeenCalledWith(payee, '1000000');
    expect(mockedAxios.request).toHaveBeenCalledTimes(2);
    expect(mockedAxios.request.mock.calls[1][0]?.headers?.['X-Payment']).toMatch(
      /^casper:.+:1000000:.+$/,
    );
    expect(result.data).toEqual({ ok: true });
    expect(result.paidAmount).toBe('1000000');
  });

  test('buildPaymentProof should return a valid base64 string', async () => {
    const proof = await client.buildPaymentProof(payee, '1000000');
    expect(proof).toMatch(/^[A-Za-z0-9+/=]+$/);

    const parsed = JSON.parse(Buffer.from(proof, 'base64').toString('utf8'));
    expect(parsed.approvals).toBeDefined();
    const isDeploy =
      'header' in parsed && 'payment' in parsed && 'session' in parsed;
    const isTxV1 = 'payload' in parsed && 'hash' in parsed;
    expect(isDeploy || isTxV1).toBe(true);
  });

  test('should throw X402PaymentError if payment rejected', async () => {
    mockedAxios.request.mockResolvedValue({
      status: 402,
      data: {},
      headers: {
        'x-payment-address': payee,
        'x-payment-amount': '1000000',
        'x-payment-network': 'casper',
      },
      statusText: 'Payment Required',
      config: {} as never,
    });

    await expect(client.request('https://api.example.com/paid')).rejects.toThrow(
      X402PaymentError,
    );
  });
});
