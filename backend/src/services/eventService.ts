import { AppError } from '../errors.js';
import type { EventData, EventFilters, EventRepository } from '../repositories/eventRepository.js';

/** Business rules for events. */
export class EventService {
  constructor(private readonly events: EventRepository) {}

  listUpcoming(filters?: EventFilters) {
    return this.events.findUpcoming(new Date().toISOString(), filters);
  }

  get(id: number) {
    const event = this.events.findById(id);
    if (!event) throw new AppError(404, 'Event not found');
    return event;
  }

  create(data: EventData) {
    this.assertCodeFree(data.code);
    return this.events.create(data);
  }

  update(id: number, changes: Partial<EventData>) {
    const updated = { ...this.get(id), ...changes };
    this.assertCodeFree(updated.code, id);
    return this.events.update(id, updated);
  }

  addSeats(id: number, seats: number) {
    this.get(id);
    this.events.changeSeats(id, seats);
    return this.get(id);
  }

  delete(id: number) {
    this.get(id);
    // Deleting would leave booking records pointing at nothing.
    if (this.events.hasBookings(id)) throw new AppError(409, 'This event has bookings and cannot be deleted');
    this.events.delete(id);
  }

  private assertCodeFree(code: string, exceptId?: number) {
    if (this.events.isCodeTaken(code, exceptId)) {
      throw new AppError(409, `Event code "${code}" is already in use`);
    }
  }
}
