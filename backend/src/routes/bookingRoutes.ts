import { Router } from 'express';
import type { BookingService } from '../services/bookingService.js';
import { idSchema, parse } from '../validate.js';
import { requireAdmin } from '../middleware/auth.js';
export function bookingRoutes(bookings: BookingService) {
  const router = Router();
  
  router.get('/', requireAdmin, (_req, res) => {
    res.json(bookings.listAll());
  });

  router.get('/me', (_req, res) => {
    res.json(bookings.listForUser(res.locals.user.id));
  });
  router.post('/:id/cancel', (req, res) => {
    res.json(bookings.cancel(res.locals.user.id, parse(idSchema, req.params.id)));
  });
  router.get('/', requireAdmin, (_req, res) => {
  res.json(bookings.listAll());
});

  return router;
}
