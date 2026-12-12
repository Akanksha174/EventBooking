import { useState, type FormEvent, type ReactNode } from 'react';
import { formatDate, formatPrice, hasStarted } from '../format';
import type { EventItem } from '../types';

const COLOURS: Record<EventItem['category'], string> = {
  concert: 'from-fuchsia-600 to-indigo-600',
  conference: 'from-sky-600 to-cyan-600',
  sports: 'from-emerald-600 to-lime-600',
  theatre: 'from-rose-600 to-orange-500',
  other: 'from-slate-600 to-slate-500',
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
    <article className="card flex flex-col overflow-hidden">
      <header className={`bg-gradient-to-br ${COLOURS[event.category]} p-5 text-white`}>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-80">{event.category} · {event.code}</p>
        <h2 className="mt-1 text-xl font-bold">{event.name}</h2>
      </header>
      <div className="flex flex-1 flex-col gap-1 border-b-2 border-dashed border-slate-200 p-5 text-sm text-slate-600">
        <p className="font-medium text-slate-900">{formatDate(event.startsAt)}</p>
        <p>{event.venue}</p>
        <p className="mt-2 flex justify-between">
          <span className="text-lg font-bold text-slate-900">{formatPrice(event.price)}</span>
          <span className={event.seatsAvailable <= 10 ? 'font-semibold text-rose-600' : ''}>
            {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </p>
      </div>
      <form onSubmit={submit} className="flex items-end gap-3 p-5">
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
