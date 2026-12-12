import { describe, it, expect, beforeEach } from 'vitest';
import { setup } from './helpers.js';

const alice = { name: 'Alice', email: 'alice@example.com', password: 'password123' };

describe('authentication', () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => { ctx = setup(); });

  it('registers a user and returns a token, never the password', async () => {
    const res = await ctx.api.post('/api/auth/register').send(alice);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Alice', email: alice.email, role: 'user' });
  });

  it('stores a hash instead of the plain password', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const row = ctx.db.prepare('SELECT password_hash FROM users').get() as { password_hash: string };
    expect(row.password_hash).not.toBe(alice.password);
  });

  it('ignores a role sent by the client', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...alice, role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/register').send({ ...alice, email: 'ALICE@example.com' });
    expect(res.status).toBe(409);
  });

  it('rejects invalid input', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ name: '', email: 'nope', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it('logs in with the correct password', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/login').send({ email: alice.email, password: alice.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('rejects a wrong password', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/login').send({ email: alice.email, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });
});
