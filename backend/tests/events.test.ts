import { describe, it, expect, beforeEach } from 'vitest';
import { setup, adminAuth, userAuth, sampleEvent, daysFromNow } from './helpers.js';

describe('events', () => {
  let ctx: ReturnType<typeof setup>;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = setup();
    admin = await adminAuth(ctx);
    user = await userAuth(ctx);
  });

  const create = (overrides = {}) =>
    ctx.api.post('/api/events').set('Authorization', admin).send(sampleEvent(overrides));
  const list = (path = '/api/events') => ctx.api.get(path).set('Authorization', user);
  const names = (res: { body: { name: string }[] }) => res.body.map((e) => e.name);

  describe('access control', () => {
    it('requires a token', async () => {
      expect((await ctx.api.get('/api/events')).status).toBe(401);
    });
    it('rejects a bad token', async () => {
      const res = await ctx.api.get('/api/events').set('Authorization', 'Bearer nonsense');
      expect(res.status).toBe(401);
    });
    it('lets only admins create, update and delete', async () => {
      const { body } = await create();
      const url = `/api/events/${body.id}`;
      expect((await ctx.api.post('/api/events').set('Authorization', user).send(sampleEvent())).status).toBe(403);
      expect((await ctx.api.put(url).set('Authorization', user).send({ name: 'X' })).status).toBe(403);
      expect((await ctx.api.delete(url).set('Authorization', user)).status).toBe(403);
    });
  });

  describe('creating and updating', () => {
    it('creates an event', async () => {
      const res = await create();
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ id: expect.any(Number), code: 'ROCK-01', price: 499.5, seatsAvailable: 100 });
    });
    it('rejects a duplicate event code with a clear error', async () => {
      await create();
      const res = await create({ name: 'Other', code: 'rock-01' });
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/code/i);
    });
    it('rejects changing a code to one already in use', async () => {
      await create();
      const { body } = await create({ code: 'JAZZ-01' });
      const res = await ctx.api.put(`/api/events/${body.id}`).set('Authorization', admin).send({ code: 'ROCK-01' });
      expect(res.status).toBe(409);
    });
    it.each([{ price: -1 }, { seatsAvailable: 1.5 }, { category: 'picnic' }, { startsAt: 'soon' }, { name: '' }])(
      'rejects invalid data %o',
      async (bad) => expect((await create(bad)).status).toBe(400),
    );
    it('updates only the fields that were sent', async () => {
      const { body } = await create();
      const res = await ctx.api.put(`/api/events/${body.id}`).set('Authorization', admin).send({ venue: 'Town Hall' });
      expect(res.body).toMatchObject({ venue: 'Town Hall', name: 'Rock Night', seatsAvailable: 100 });
    });

    //imp
    it('does not let an update overwrite the seat count', async () => {
    const { body } = await create();
    const res = await ctx.api.put(`/api/events/${body.id}`).set('Authorization', admin).send({ seatsAvailable: 5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/seatsAvailable/);
    expect((await list()).body[0].seatsAvailable).toBe(100);
    });

    it('returns 404 for a missing event', async () => {
      const res = await ctx.api.put('/api/events/999').set('Authorization', admin).send({ name: 'X' });
      expect(res.status).toBe(404);
    });
    it('deletes an event', async () => {
      const { body } = await create();
      expect((await ctx.api.delete(`/api/events/${body.id}`).set('Authorization', admin)).status).toBe(204);
      expect((await list()).body).toEqual([]);
    });
  });

  describe('listing and searching', () => {
    beforeEach(async () => {
      await create({ code: 'A', name: 'Rock Night', venue: 'City Arena', price: 500, startsAt: daysFromNow(10) });
      await create({ code: 'B', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', price: 2000, startsAt: daysFromNow(30) });
      await create({ code: 'C', name: 'Old Show', startsAt: daysFromNow(-1) });
    });

    it('lists upcoming events, soonest first', async () => {
      expect(names(await list())).toEqual(['Rock Night', 'Tech Summit']);
    });
    it.each([
      ['name=rock', ['Rock Night']],
      ['venue=expo', ['Tech Summit']],
      ['category=conference', ['Tech Summit']],
      ['minPrice=1000', ['Tech Summit']],
      ['maxPrice=1000', ['Rock Night']],
      ['name=%25', []],
    ])('searches by %s', async (query, expected) => {
      expect(names(await list(`/api/events/search?${query}`))).toEqual(expected);
    });

    //imp
        it.each([`from=${daysFromNow(40)}&to=${daysFromNow(20)}`, 'minPrice=100&maxPrice=50', 'minPrice=1&maxPrice=0'])(
      'rejects the reversed range %s',
      async (query) => expect((await list(`/api/events/search?${query}`)).status).toBe(400),
    );
    
    it('searches by date range', async () => {
      const res = await list(`/api/events/search?from=${daysFromNow(20)}&to=${daysFromNow(40)}`);
      expect(names(res)).toEqual(['Tech Summit']);
    });
  });
});
