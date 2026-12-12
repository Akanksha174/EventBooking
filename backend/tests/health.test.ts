import { setup } from './helpers.js';
import { describe, it, expect } from 'vitest';

describe('health check', () => {
  it('reports that the API is up', async () => {
    const res = await setup().api.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
