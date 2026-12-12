import { describe, it, expect, vi } from 'vitest';
import { setup, userAuth } from './helpers.js';

describe('error responses', () => {
  it('explains a badly formed JSON body', async () => {
    const res = await setup().api.post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/JSON/);
  });

  it('hides internal details when something unexpected breaks', async () => {
    const ctx = setup();
    const auth = await userAuth(ctx);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    ctx.db.close();
    const res = await ctx.api.get('/api/events').set('Authorization', auth);
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Something went wrong' });
    log.mockRestore();
  });
});
