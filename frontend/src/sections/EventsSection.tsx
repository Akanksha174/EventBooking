import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import { Modal } from '../components/Modal';
import { SearchBar } from '../components/SearchBar';
import { formatPrice } from '../format';
import { scrollToSection } from '../scroll';
import type { Booking, EventItem } from '../types';
import { useNotice } from '../useNotice';

interface Props {
  events: EventItem[] | null;
  isAdmin: boolean;
  onSearch: (query: string) => void;
  /** Reloads events and bookings after anything changes. */
  onChanged: () => Promise<unknown>;
}

/** Search, event cards (booking happens inside each card) and admin event controls. */
export function EventsSection({ events, isAdmin, onSearch, onChanged }: Props) {
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const { run, banner } = useNotice();

  const book = async (event: EventItem, tickets: number) => {
    try {
      setConfirmed(await api<Booking>(`/events/${event.id}/book`, 'POST', { tickets }));
    } finally {
      await onChanged(); // seat counts may have changed even if booking failed
    }
  };

  const change = async (action: () => Promise<unknown>, success: string) => {
    const ok = await run(action, success);
    await onChanged();
    return ok;
  };

  const openForm = (target: EventItem | 'new') => {
    setEditing(target);
    scrollToSection('events');
  };

  const save = async (data: Record<string, unknown>) => {
    const ok = await change(
      () => editing === 'new' || !editing ? api('/events', 'POST', data) : api(`/events/${editing.id}`, 'PUT', data),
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
      <button className="btn-ghost" onClick={() => openForm(event)}>Edit</button>
      <button
        className="btn-danger"
        onClick={() => confirm(`Delete ${event.name}?`) && change(() => api(`/events/${event.id}`, 'DELETE'), 'Event deleted')}
      >
        Delete
      </button>
    </>
  );

  return (
    <section id="events">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-extrabold">Upcoming events</h2>
        {isAdmin && <button className="btn-lime" onClick={() => openForm('new')}>+ New event</button>}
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
      <SearchBar onSearch={onSearch} />
      {events === null && <p className="text-slate-500">Loading…</p>}
      {events?.length === 0 && <p className="text-slate-500">No events found.</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onBook={(tickets) => book(event, tickets)}
            adminActions={isAdmin ? adminActions(event) : undefined}
          />
        ))}
      </div>

      {confirmed && (
        <Modal title="Booking confirmed 🎉">
          <p className="text-slate-600">
            Booking <strong className="text-lime">#{confirmed.id}</strong>: {confirmed.tickets}{' '}
            {confirmed.tickets === 1 ? 'ticket' : 'tickets'} for {confirmed.eventName}, {formatPrice(confirmed.totalPrice)}.
          </p>
          <div className="mt-5 flex gap-3">
            <button className="btn-lime" onClick={() => { setConfirmed(null); scrollToSection('bookings'); }}>View my bookings</button>
            <button className="btn-ghost" onClick={() => setConfirmed(null)}>Close</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
