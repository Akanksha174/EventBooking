import express from 'express';
import type { Db } from './db.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { EventRepository } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { AuthService } from './services/authService.js';
import { EventService } from './services/eventService.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
}

/** Wires the layers together. Dependencies are passed in, so tests can swap them. */
export function createApp({ db, jwtSecret }: AppOptions) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);
  const events = new EventService(new EventRepository(db));

  const app = express();
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', requireAuth(jwtSecret), eventRoutes(events));
  app.use(errorHandler);
  return app;
}
