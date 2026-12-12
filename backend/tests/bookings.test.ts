import { describe, it, expect, beforeEach } from 'vitest';
import { setup, adminAuth, userAuth, sampleEvent, daysFromNow } from './helpers.js';

describe('bookings', () => {
  let ctx: ReturnType<typeof setup>;
  let admin: string;
  let user: string;
  let eventId: number;

  beforeEach(async () => {
    ctx = setup();
    admin = await adminAuth(ctx);
    user = await userAuth(ctx);
    const res = await ctx.api.post('/api/events').set('Authorization', admin)
      .send(sampleEvent({ price: 100, seatsAvailable: 10 }));
    eventId = res.body.id;
  });

  const book = (tickets: unknown, who = user, id = eventId) =>
    ctx.api.post(`/api/events/${id}/book`).set('Authorization', who).send({ tickets });
  const cancel = (id: number, who = user) =>
    ctx.api.post(`/api/bookings/${id}/cancel`).set('Authorization', who);
  const mine = async (who = user) => (await ctx.api.get('/api/bookings/me').set('Authorization', who)).body;
  const seats = () =>
    (ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(eventId) as { n: number }).n;
  /** Moves the event into the past, which the API would not let us book. */
  const startEvent = () =>
    ctx.db.prepare('UPDATE events SET starts_at = ? WHERE id = ?').run(daysFromNow(-1), eventId);

  it('books tickets, records the booking and reduces the seats', async () => {
    const res = await book(3);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      eventId, tickets: 3, totalPrice: 300, status: 'confirmed', bookedAt: expect.any(String),
    });
    expect(seats()).toBe(7);
  });

  it('allows booking exactly the remaining seats', async () => {
    expect((await book(10)).status).toBe(201);
    expect(seats()).toBe(0);
  });

  it.each([0, -1, 1.5, '2', null, 11])('rejects %j tickets and leaves seats unchanged', async (tickets) => {
    const res = await book(tickets);
    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
    expect(seats()).toBe(10);
  });

  it('rejects booking an event that has started', async () => {
    startEvent();
    expect((await book(1)).status).toBe(400);
    expect(seats()).toBe(10);
  });

  it('returns 404 for a missing event', async () => {
    expect((await book(1, user, 999)).status).toBe(404);
  });

  it('keeps the price paid when the event price changes later', async () => {
    await book(2);
    await ctx.api.put(`/api/events/${eventId}`).set('Authorization', admin).send({ price: 999 });
    expect((await mine())[0]).toMatchObject({ totalPrice: 200, eventName: 'Rock Night' });
  });

  it('shows users only their own bookings', async () => {
    await book(1);
    const other = await userAuth(ctx, 'other@example.com');
    expect(await mine(other)).toEqual([]);
    expect(await mine()).toHaveLength(1);
  });

  it('cancels a booking and returns the seats', async () => {
    const { body } = await book(4);
    const res = await cancel(body.id);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(seats()).toBe(10);
  });

  it('cannot cancel twice', async () => {
    const { body } = await book(4);
    await cancel(body.id);
    expect((await cancel(body.id)).status).toBe(409);
    expect(seats()).toBe(10);
  });

  it('lets only the owner cancel, not even an admin', async () => {
    const { body } = await book(2);
    expect((await cancel(body.id, admin)).status).toBe(403);
    expect(seats()).toBe(8);
  });

  it('cannot cancel once the event has started', async () => {
    const { body } = await book(2);
    startEvent();
    expect((await cancel(body.id)).status).toBe(400);
    expect(seats()).toBe(8);
  });

  it('refuses to delete an event that has bookings', async () => {
    await book(1);
    const res = await ctx.api.delete(`/api/events/${eventId}`).set('Authorization', admin);
    expect(res.status).toBe(409);
  });

  describe('adding seats', () => {
    const add = (n: unknown, who = admin) =>
      ctx.api.post(`/api/events/${eventId}/add-seats`).set('Authorization', who).send({ seats: n });

    it('adds seats', async () => {
      const res = await add(50);
      expect(res.body.seatsAvailable).toBe(60);
    });
    it('is admin only', async () => {
      expect((await add(50, user)).status).toBe(403);
    });
    it.each([0, -5, 2.5])('rejects %j', async (n) => {
      expect((await add(n)).status).toBe(400);
      expect(seats()).toBe(10);
    });
  });
});
