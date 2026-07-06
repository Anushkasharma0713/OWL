import request from 'supertest';

describe('rate limiter', () => {
  let app: import('express').Application;
  const validProof = Buffer.from(
    JSON.stringify({ hash: 'x', payload: {}, approvals: [] }),
  ).toString('base64');
  const payment = `casper:account-hash-deadbeef:1000000:${validProof}`;

  beforeAll(async () => {
    process.env.RATE_LIMIT_MAX = '2';
    process.env.RATE_LIMIT_WINDOW_MS = '60000';
    jest.resetModules();
    const mod = await import('../app');
    app = mod.createApp();
  });

  it('returns 429 after exceeding configured limit', async () => {
    await request(app).get('/api/price').set('X-Payment', payment);
    await request(app).get('/api/price').set('X-Payment', payment);
    const response = await request(app).get('/api/price').set('X-Payment', payment);
    expect(response.status).toBe(429);
  });
});
