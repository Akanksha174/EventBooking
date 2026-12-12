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
