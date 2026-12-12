import express from 'express';
import type { Db } from './db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { AuthService } from './services/authService.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
}

/** Wires the layers together. Dependencies are passed in, so tests can swap them. */
export function createApp({ db, jwtSecret }: AppOptions) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);

  const app = express();
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes(auth));
  app.use(errorHandler);
  return app;
}
