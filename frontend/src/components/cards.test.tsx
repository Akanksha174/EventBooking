import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Booking, EventItem } from '../types';
import { BookingCard } from './BookingCard';
import { EventCard } from './EventCard';

afterEach(cleanup);

const future = new Date(Date.now() + 86_400_000).toISOString();
const past = new Date(Date.now() - 86_400_000).toISOString();
const event: EventItem = {
  id: 1, code: 'A', name: 'Rock Night', venue: 'Arena', category: 'concert',
  startsAt: future, price: 100, seatsAvailable: 5,
};
const booking: Booking = {
  id: 1, eventName: 'Rock Night', eventVenue: 'Arena', eventStartsAt: future,
  tickets: 2, totalPrice: 200, bookedAt: past, status: 'confirmed',
};
const button = (name: RegExp) => screen.queryByRole('button', { name }) as HTMLButtonElement | null;

describe('EventCard', () => {
  it('books the chosen number of tickets', () => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);
    fireEvent.change(screen.getByLabelText(/tickets/i), { target: { value: '3' } });
    fireEvent.click(button(/book/i)!);
    expect(onBook).toHaveBeenCalledWith(3);
  });
  it('disables booking when sold out', () => {
    render(<EventCard event={{ ...event, seatsAvailable: 0 }} onBook={vi.fn()} />);
    expect(button(/sold out/i)!.disabled).toBe(true);
  });
  it('disables booking once the event has started', () => {
    render(<EventCard event={{ ...event, startsAt: past }} onBook={vi.fn()} />);
    expect(button(/started/i)!.disabled).toBe(true);
  });
});

describe('BookingCard', () => {
  it('offers Cancel on an upcoming confirmed booking', () => {
    const onCancel = vi.fn();
    render(<BookingCard booking={booking} onCancel={onCancel} />);
    fireEvent.click(button(/cancel/i)!);
    expect(onCancel).toHaveBeenCalled();
  });
  it.each([{ status: 'cancelled' as const }, { eventStartsAt: past }])('hides Cancel for %o', (change) => {
    render(<BookingCard booking={{ ...booking, ...change }} onCancel={vi.fn()} />);
    expect(button(/cancel/i)).toBeNull();
  });
});

describe('ticket quantity', () => {
  it.each(['0', '1.5', '6'])('refuses %s tickets with a message', (value) => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);
    fireEvent.change(screen.getByLabelText(/tickets/i), { target: { value } });
    fireEvent.click(button(/book/i)!);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(onBook).not.toHaveBeenCalled();
  });
});
