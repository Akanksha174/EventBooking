import type { Db } from '../db.js';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;

export interface EventData {
  code: string;
  name: string;
  venue: string;
  category: (typeof CATEGORIES)[number];
  startsAt: string;
  price: number;
  seatsAvailable: number;
}
export type Event = EventData & { id: number };

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

// Renames columns to the API's field names and converts paise back to rupees.
const SELECT = `SELECT id, code, name, venue, category, starts_at AS startsAt,
  price_paise / 100.0 AS price, seats_available AS seatsAvailable FROM events`;

const toPaise = (rupees: number) => Math.round(rupees * 100);

export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    return this.db.prepare(`${SELECT} WHERE id = ?`).get(id) as unknown as Event | undefined;
  }

  isCodeTaken(code: string, exceptId = 0): boolean {
    return !!this.db.prepare('SELECT 1 FROM events WHERE code = ? AND id <> ?').get(code, exceptId);
  }

  /** Events starting after `now` that match every filter given. */
  findUpcoming(now: string, filters: EventFilters = {}): Event[] {
    const where = ['starts_at > ?'];
    const params: (string | number)[] = [now];
    const add = (condition: string, value: string | number | undefined) => {
      if (value === undefined || value === '') return;
      where.push(condition);
      params.push(value); // values are always bound with "?", never pasted into the SQL
    };
    // instr() treats characters like % literally, unlike LIKE.
    add('instr(lower(name), lower(?)) > 0', filters.name);
    add('instr(lower(venue), lower(?)) > 0', filters.venue);
    add('category = ?', filters.category);
    add('starts_at >= ?', filters.from);
    add('starts_at <= ?', filters.to);
    add('price_paise >= ?', filters.minPrice === undefined ? undefined : toPaise(filters.minPrice));
    add('price_paise <= ?', filters.maxPrice === undefined ? undefined : toPaise(filters.maxPrice));
    return this.db
      .prepare(`${SELECT} WHERE ${where.join(' AND ')} ORDER BY starts_at`)
      .all(...params) as unknown as Event[];
  }

  create(e: EventData): Event {
    const { lastInsertRowid } = this.db
      .prepare(`INSERT INTO events (code, name, venue, category, starts_at, price_paise, seats_available)
                VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(e.code, e.name, e.venue, e.category, e.startsAt, toPaise(e.price), e.seatsAvailable);
    return this.findById(Number(lastInsertRowid))!;
  }

  update(id: number, e: EventData): Event {
    this.db
      .prepare(`UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
                price_paise = ?, seats_available = ? WHERE id = ?`)
      .run(e.code, e.name, e.venue, e.category, e.startsAt, toPaise(e.price), e.seatsAvailable, id);
    return this.findById(id)!;
  }

  /** Adds (or, with a negative number, removes) seats in a single statement. */
  changeSeats(id: number, by: number): void {
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(by, id);
  }

  hasBookings(id: number): boolean {
    return !!this.db.prepare('SELECT 1 FROM bookings WHERE event_id = ?').get(id);
  }

  delete(id: number): void {
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }
}
