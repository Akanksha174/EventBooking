import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import { SearchBar } from '../components/SearchBar';
import type { EventItem } from '../types';
import { useNotice } from '../useNotice';

export function EventsPage({ isAdmin }: { isAdmin: boolean }) {
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const { run, banner } = useNotice();

  const load = useCallback(
    async () => setEvents(await api<EventItem[]>(query ? `/events/search?${query}` : '/events')),
    [query],
  );
  useEffect(() => { run(load); }, [load]);

  /** Performs a change, then refreshes the list so seat counts are current. */
  const change = async (action: () => Promise<unknown>, success: string) => {
    const ok = await run(action, success);
    await load().catch(() => {});
    return ok;
  };

  const save = async (data: Record<string, unknown>) => {
    const ok = await change(
      () => editing === 'new' || !editing
        ? api('/events', 'POST', data)
        : api(`/events/${editing.id}`, 'PUT', data),
      'Event saved',
    );
    if (ok) setEditing(null); // on failure, keep the form open so it can be corrected
  };

  const addSeats = (e: FormEvent<HTMLFormElement>, id: number) => {
    e.preventDefault();
    const form = e.currentTarget;
    const seats = Number(new FormData(form).get('seats'));
    change(() => api(`/events/${id}/add-seats`, 'POST', { seats }), `Added ${seats} seats`);
    form.reset();
  };

  const adminActions = (event: EventItem) => (
    <>
      <form onSubmit={(e) => addSeats(e, event.id)} className="flex gap-2">
        <input className="input w-24" name="seats" type="number" min={1} step={1} required placeholder="Seats" aria-label="Seats to add" />
        <button className="btn-ghost">Add seats</button>
      </form>
      <button className="btn-ghost" onClick={() => { setEditing(event); scrollTo(0, 0); }}>Edit</button>
      <button
        className="btn-danger"
        onClick={() => confirm(`Delete ${event.name}?`) && change(() => api(`/events/${event.id}`, 'DELETE'), 'Event deleted')}
      >
        Delete
      </button>
    </>
  );

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-medium">Upcoming events</h1>
          <p className="mt-1 text-sm text-slate-500">Find something to look forward to.</p>
        </div>
        {isAdmin && <button className="btn-primary" onClick={() => setEditing('new')}>+ New event</button>}
      </div>
      {banner}
      {editing && (
        <EventForm
          key={editing === 'new' ? 'new' : editing.id}
          event={editing === 'new' ? undefined : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <SearchBar onSearch={setQuery} />
      {events === null && <p className="text-slate-500">Loading…</p>}
      {events?.length === 0 && <p className="text-slate-500">No events found.</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onBook={(tickets) => change(() => api(`/events/${event.id}/book`, 'POST', { tickets }), `Booked! See it under My Bookings.`)}
            adminActions={isAdmin ? adminActions(event) : undefined}
          />
        ))}
      </div>
    </>
  );
}
