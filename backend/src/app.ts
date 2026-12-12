import express from 'express';
import type { Db } from './db.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { BookingRepository } from './repositories/bookingRepository.js';
import { EventRepository } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { authRoutes } from './routes/authRoutes.js';
import { bookingRoutes } from './routes/bookingRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { AuthService } from './services/authService.js';
import { BookingService } from './services/bookingService.js';
import { EventService } from './services/eventService.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
}

/** Wires the layers together. Dependencies are passed in, so tests can swap them. */
export function createApp({ db, jwtSecret }: AppOptions) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);
  const eventRepository = new EventRepository(db);
  const events = new EventService(eventRepository);
  const bookings = new BookingService(db, eventRepository, new BookingRepository(db));

  const app = express();
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', requireAuth(jwtSecret), eventRoutes(events, bookings));
  app.use('/api/bookings', requireAuth(jwtSecret), bookingRoutes(bookings));
  app.use(errorHandler);
  return app;
}
