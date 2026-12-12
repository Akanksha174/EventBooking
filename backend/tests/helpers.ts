import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db.js';

export const JWT_SECRET = 'test-secret';

/** A fresh app with its own empty database, so tests never affect each other. */
export function setup() {
  const db = openDatabase(':memory:');
  const app = createApp({ db, jwtSecret: JWT_SECRET });
  return { db, app, api: request(app) };
}

/** Creates a normal user and returns their Authorization header. */
export async function userAuth(ctx: ReturnType<typeof setup>, email = 'user@example.com') {
  const res = await ctx.api.post('/api/auth/register').send({ name: 'User', email, password: 'password123' });
  return `Bearer ${res.body.token}`;
}

/** Admins cannot self-register, so tests promote a user directly in the database. */
export async function adminAuth(ctx: ReturnType<typeof setup>) {
  await userAuth(ctx, 'admin@example.com');
  ctx.db.prepare("UPDATE users SET role = 'admin' WHERE email = 'admin@example.com'").run();
  const res = await ctx.api.post('/api/auth/login').send({ email: 'admin@example.com', password: 'password123' });
  return `Bearer ${res.body.token}`;
}

export const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export const sampleEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: daysFromNow(10),
  price: 499.5,
  seatsAvailable: 100,
  ...overrides,
});
