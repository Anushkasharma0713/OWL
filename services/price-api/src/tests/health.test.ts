import request from 'supertest';
import { createApp } from '../app';

describe('health endpoint', () => {
  const app = createApp();

  it('GET /health returns ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.service).toBe('price-api');
  });
});

describe('status endpoint', () => {
  const app = createApp();

  it('GET /status returns service metadata', async () => {
    const response = await request(app).get('/status');
    expect(response.status).toBe(200);
    expect(response.body.service).toBe('price-api');
    expect(response.body.version).toBe('1.0.0');
    expect(response.body.healthy).toBe(true);
    expect(['mock', 'live']).toContain(response.body.provider);
  });
});
