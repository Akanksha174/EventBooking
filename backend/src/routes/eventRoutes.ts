import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth.js';
import { CATEGORIES } from '../repositories/eventRepository.js';
import type { BookingService } from '../services/bookingService.js';
import type { EventService } from '../services/eventService.js';
import { idSchema, isoDate, parse } from '../validate.js';

const text = z.string().trim().min(1).max(120);
const eventSchema = z.object({
  code: text.toUpperCase(),
  name: text,
  venue: text,
  category: z.enum(CATEGORIES),
  startsAt: isoDate,
  price: z.number().min(0).max(10_000_000).multipleOf(0.01),
  seatsAvailable: z.number().int().min(0).max(1_000_000),
});

// imp Seats are set on creation and then changed only by booking, cancelling and add-seats.
const updateSchema = eventSchema.partial().extend({
  seatsAvailable: z.never('cannot be edited, use Add seats instead').optional(),
});

// Query-string values arrive as text; blank ones mean "no filter".
const optional = <S extends z.ZodType>(schema: S) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema.optional());
const price = optional(z.coerce.number().min(0));
//
const searchSchema = z.object({
  name: optional(z.string()),
  venue: optional(z.string()),
  category: optional(z.enum(CATEGORIES)),
  from: optional(isoDate),
  to: optional(isoDate),
  minPrice: price,
  maxPrice: price,
})
  // Cross-field rules. ISO strings in UTC compare correctly as text.
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    path: ['from'],
    message: 'must not be after "to"',
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    path: ['minPrice'],
    message: 'must not be greater than maxPrice',
  });


const count = z.number().int('must be a whole number').min(1, 'must be at least 1');
const bookSchema = z.object({ tickets: count });
const addSeatsSchema = z.object({ seats: count.max(1_000_000) });

export function eventRoutes(events: EventService, bookings: BookingService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get('/search', (req, res) => {
    res.json(events.listUpcoming(parse(searchSchema, req.query)));
  });
  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(eventSchema, req.body)));
  });
  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(parse(idSchema, req.params.id), parse(updateSchema, req.body)));
  });
  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parse(idSchema, req.params.id));
    res.status(204).end();
  });

  router.post('/:id/book', (req, res) => {
    const { tickets } = parse(bookSchema, req.body);
    res.status(201).json(bookings.book(res.locals.user.id, parse(idSchema, req.params.id), tickets));
  });
  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { seats } = parse(addSeatsSchema, req.body);
    res.json(events.addSeats(parse(idSchema, req.params.id), seats));
  });

  return router;
}
