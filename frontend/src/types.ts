export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;

export interface User { id: number; name: string; email: string; role: 'user' | 'admin' }

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: (typeof CATEGORIES)[number];
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

/** A booking as an admin sees it. */
export type BookingRecord = Booking & { userName: string; userEmail: string };

export interface Booking {
  id: number;
  eventName: string;
  eventVenue: string;
  eventStartsAt: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}
