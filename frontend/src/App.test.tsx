import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const event = {
  id: 1, code: 'MUS-1', name: 'Rock Night', venue: 'Arena', category: 'concert',
  startsAt: new Date(Date.now() + 86_400_000).toISOString(), price: 100, seatsAvailable: 5,
};
const booking = {
  id: 42, eventName: 'Rock Night', eventVenue: 'Arena', eventStartsAt: event.startsAt,
  tickets: 2, totalPrice: 200, bookedAt: new Date().toISOString(), status: 'confirmed',
};
const scroll = vi.fn();

beforeEach(() => {
  Element.prototype.scrollIntoView = scroll;
  vi.stubGlobal('fetch', vi.fn(async (url: string, options?: { method?: string }) => {
    const body = options?.method === 'POST' ? booking : url.startsWith('/api/events') ? [event] : [];
    return new Response(JSON.stringify(body), { status: 200 });
  }));
});
afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); scroll.mockClear(); });

const logIn = (role: 'user' | 'admin') =>
  localStorage.setItem('session', JSON.stringify({ token: 't', user: { id: 1, name: 'Priya', email: 'p@x.com', role } }));

describe('before logging in', () => {
  it('shows only the sign-in screen, with no navigation bar', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });
  it('can go back to a home preview and return', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /back to home/i }));
    fireEvent.click(screen.getByRole('button', { name: /get tickets/i }));
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
  });
});

//imp frontend tests
describe('with an invalid stored session', () => {
  it.each(['{not json', '{}', '"text"', '{"token":"t"}'])('clears %s and shows sign-in', (stored) => {
    localStorage.setItem('session', stored);
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeTruthy();
    expect(localStorage.getItem('session')).toBeNull();
  });
});

describe('after logging in', () => {
  it('puts every section on one page', async () => {
    logIn('user');
    const { container } = render(<App />);
    await screen.findByRole('heading', { name: 'Rock Night' });
    expect([...container.querySelectorAll('section[id]')].map((s) => s.id)).toEqual(['home', 'join', 'events', 'bookings']);
  });
  it('scrolls down to the events when "Get tickets" is clicked', async () => {
    logIn('user');
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: /get tickets/i }));
    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth' });
    expect((scroll.mock.contexts[0] as Element).id).toBe('events');
  });
  it('confirms a booking with its booking ID', async () => {
    logIn('user');
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: 'Book' }));
    expect(within(await screen.findByRole('dialog')).getByText(/#42/)).toBeTruthy();
  });
  it('shows the admin section only to admins', async () => {
    logIn('admin');
    const { container } = render(<App />);
    await screen.findByRole('heading', { name: 'Rock Night' });
    expect(container.querySelector('section#admin')).not.toBeNull();
  });
});

describe('when booking records fail to load', () => {
  it('still loads the events, hides the table and shows the error', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      url === '/api/bookings'
        ? new Response('Not found', { status: 404 })
        : new Response(JSON.stringify(url === '/api/events' ? [event] : []), { status: 200 })));
    logIn('admin');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeTruthy();
        expect(screen.queryByText(/booking records \(/i)).toBeNull();
    expect(screen.getByText(/could not load booking records/i)).toBeTruthy();
  });
});
