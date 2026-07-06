import request from 'supertest';
import { createApp } from '../app';

const validProof = Buffer.from(
  JSON.stringify({
    hash: 'deploy-hash',
    payload: {},
    approvals: [],
  }),
).toString('base64');

describe('price endpoint', () => {
  const app = createApp();

  it('GET /api/price returns 402 without payment header', async () => {
    const response = await request(app).get('/api/price');
    expect(response.status).toBe(402);
    expect(response.body.error).toBe('Payment Required');
    expect(response.headers['x-payment-address']).toBeDefined();
    expect(response.headers['x-payment-amount']).toBeDefined();
    expect(response.headers['x-payment-network']).toBeDefined();
  });

  it('GET /api/price returns price with valid payment header', async () => {
    const payment = `casper:account-hash-deadbeef:1000000:${validProof}`;
    const response = await request(app).get('/api/price').set('X-Payment', payment);

    expect(response.status).toBe(200);
    expect(response.body.symbol).toBe('CSPR');
    expect(typeof response.body.price).toBe('number');
    expect(response.body.timestamp).toBeDefined();
  });

  it('GET /api/price returns 403 for invalid payment header', async () => {
    const response = await request(app).get('/api/price').set('X-Payment', 'bad-header');
    expect(response.status).toBe(403);
  });
});
