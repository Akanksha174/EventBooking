import type { Db } from '../db.js';

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  eventName: string;
  eventVenue: string;
  eventStartsAt: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}

/** A booking plus, for admins. implemented */ 
export type BookingRecord = Booking & { userName: string; userEmail: string };



// Joins the event so the client can show its name and date.
const SELECT = `SELECT b.id, b.user_id AS userId, b.event_id AS eventId, e.name AS eventName,
  e.venue AS eventVenue, e.starts_at AS eventStartsAt, b.tickets,
  b.total_paise / 100.0 AS totalPrice, b.booked_at AS bookedAt, b.status
  FROM bookings b JOIN events e ON e.id = b.event_id`;

export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Booking | undefined {
    return this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as unknown as Booking | undefined;
  }

  findByUser(userId: number): Booking[] {
    return this.db
      .prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as unknown as Booking[];
  }

  create(userId: number, eventId: number, tickets: number, totalPrice: number, bookedAt: string): Booking {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO bookings (user_id, event_id, tickets, total_paise, booked_at) VALUES (?, ?, ?, ?, ?)')
      .run(userId, eventId, tickets, Math.round(totalPrice * 100), bookedAt);
    return this.findById(Number(lastInsertRowid))!;
  }

  markCancelled(id: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

    findAll(): BookingRecord[] {
    // Columns are listed one by one so that password_hash can never be returned.
    return this.db
      .prepare(`SELECT r.*, u.name AS userName, u.email AS userEmail
        FROM (${SELECT}) r JOIN users u ON u.id = r.userId
        ORDER BY r.bookedAt DESC, r.id DESC`)
      .all() as unknown as BookingRecord[];
  }
}
