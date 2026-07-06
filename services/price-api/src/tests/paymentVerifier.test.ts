import { parsePaymentHeader, paymentVerifier } from '../services/paymentVerifier';

const validProof = Buffer.from(
  JSON.stringify({
    hash: 'abc123',
    payload: {},
    approvals: [],
  }),
).toString('base64');

describe('paymentVerifier', () => {
  it('parses a valid X-Payment header', () => {
    const header = `casper:account-hash-deadbeef:${'1000000'}:${validProof}`;
    const parsed = parsePaymentHeader(header);
    expect(parsed?.payeeAddress).toBe('account-hash-deadbeef');
    expect(parsed?.amount).toBe('1000000');
  });

  it('rejects invalid header format', async () => {
    const result = await paymentVerifier.verify('invalid-header');
    expect(result.valid).toBe(false);
  });

  it('accepts valid mock payment header', async () => {
    const header = `casper:account-hash-deadbeef:1000000:${validProof}`;
    const result = await paymentVerifier.verify(header);
    expect(result.valid).toBe(true);
    expect(result.deployHash).toBe('abc123');
  });

  it('rejects malformed proof payload', async () => {
    const badProof = Buffer.from('not-json').toString('base64');
    const header = `casper:account-hash-deadbeef:1000000:${badProof}`;
    const result = await paymentVerifier.verify(header);
    expect(result.valid).toBe(false);
  });
});
