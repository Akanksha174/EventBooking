import { useState, type FormEvent, type ReactNode } from 'react';
import { formatDate, formatPrice, hasStarted } from '../format';
import type { EventItem } from '../types';

// Soft tints, one per category.
const COLOURS: Record<EventItem['category'], string> = {
  concert: 'bg-[#ebe7f2] text-[#4b4266]',
  conference: 'bg-[#e3edf1] text-[#33545f]',
  sports: 'bg-[#e6eee2] text-[#43593a]',
  theatre: 'bg-[#f5e8e2] text-[#73483a]',
  other: 'bg-[#efece4] text-[#57523f]',
};

interface Props {
  event: EventItem;
  onBook: (tickets: number) => void;
  adminActions?: ReactNode;
}

/** One event, styled like a ticket stub. */
export function EventCard({ event, onBook, adminActions }: Props) {
  const [tickets, setTickets] = useState(1);
  const started = hasStarted(event.startsAt);
  const soldOut = event.seatsAvailable === 0;
  const disabled = started || soldOut;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onBook(tickets);
  };

  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5">
      <header className={`${COLOURS[event.category]} px-6 py-6`}>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-80">{event.category} · {event.code}</p>
        <h2 className="mt-1 text-2xl font-medium">{event.name}</h2>
      </header>
      <div className="flex flex-1 flex-col gap-1 border-b border-dashed border-slate-200 px-6 py-5 text-sm text-slate-600">
        <p className="font-medium text-slate-900">{formatDate(event.startsAt)}</p>
        <p>{event.venue}</p>
        <p className="mt-2 flex justify-between">
          <span className="text-lg font-semibold text-slate-800">{formatPrice(event.price)}</span>
          <span className={event.seatsAvailable <= 10 ? 'font-semibold text-[#a4584a]' : ''}>
            {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </p>
      </div>
      <form onSubmit={submit} className="flex items-end gap-3 px-6 py-5">
        <label className="label w-24">
          Tickets
          <input
            className="input mt-1" type="number" min={1} max={event.seatsAvailable} step={1} required
            disabled={disabled} value={tickets} onChange={(e) => setTickets(Number(e.target.value))}
          />
        </label>
        <button className="btn-primary flex-1" disabled={disabled}>
          {started ? 'Already started' : soldOut ? 'Sold out' : 'Book'}
        </button>
      </form>
      {adminActions && <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50 p-4">{adminActions}</div>}
    </article>
  );
}
