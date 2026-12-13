import { transaction, type Db } from '../db.js';
import { AppError } from '../errors.js';
import type { BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';

const hasStarted = (startsAt: string) => startsAt <= new Date().toISOString();

/** Business rules for booking and cancelling. */
export class BookingService {
  constructor(
    private readonly db: Db,
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
  ) {}

  book(userId: number, eventId: number, tickets: number) {
    // The seat check and the seat update must not be separated, or we could oversell.
    return transaction(this.db, () => {
      const event = this.events.findById(eventId);
      if (!event) throw new AppError(404, 'Event not found');
      if (hasStarted(event.startsAt)) throw new AppError(400, 'This event has already started');
      if (tickets > event.seatsAvailable) {
        throw new AppError(400, `Only ${event.seatsAvailable} seats are available`);
      }
      this.events.changeSeats(eventId, -tickets);
      return this.bookings.create(userId, eventId, tickets, event.price * tickets, new Date().toISOString());
    });
  }

  listForUser(userId: number) {
    return this.bookings.findByUser(userId);
  }
  listAll() {
  return this.bookings.findAll();
}

  cancel(userId: number, bookingId: number) {
    return transaction(this.db, () => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new AppError(404, 'Booking not found');
      if (booking.userId !== userId) throw new AppError(403, 'You can only cancel your own bookings');
      if (booking.status === 'cancelled') throw new AppError(409, 'This booking is already cancelled');
      if (hasStarted(booking.eventStartsAt)) {
        throw new AppError(400, 'Bookings cannot be cancelled after the event starts');
      }
      this.bookings.markCancelled(bookingId);
      this.events.changeSeats(booking.eventId, booking.tickets);
      return this.bookings.findById(bookingId)!;
    });
  }
}
