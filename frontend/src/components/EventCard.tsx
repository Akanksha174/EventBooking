import { useState, type FormEvent, type ReactNode } from 'react';
import { formatDate, formatPrice, hasStarted } from '../format';
import type { EventItem } from '../types';

// Each category gets its own gradient from the same family.
const COLOURS: Record<EventItem['category'], string> = {
  concert: 'from-[#8b5cf6] to-[#3b2a85]',
  conference: 'from-[#4f7df0] to-[#2b2a7a]',
  sports: 'from-[#2f9e8f] to-[#24305e]',
  theatre: 'from-[#c45c9c] to-[#43246b]',
  other: 'from-[#6b6b9a] to-[#2e2856]',
};

interface Props {
  event: EventItem;
  onBook: (tickets: number) => unknown;
  adminActions?: ReactNode;
}

/** One event, styled like a ticket stub. */
export function EventCard({ event, onBook, adminActions }: Props) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const started = hasStarted(event.startsAt);
  const soldOut = event.seatsAvailable === 0;
  const disabled = started || soldOut;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isInteger(tickets) || tickets < 1) return setError('Enter a whole number of at least 1');
    if (tickets > event.seatsAvailable) return setError(`Only ${event.seatsAvailable} seats are available`);
    setError('');
    setBusy(true); // stops a double click from booking twice
    try {
      await onBook(tickets);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-600/30">
      <header className={`relative overflow-hidden bg-gradient-to-br ${COLOURS[event.category]} px-6 py-6 text-white`}>
        <span aria-hidden="true" className="absolute -right-8 -top-8 size-32 rounded-full bg-lime/30 blur-2xl" />
        <p className="text-xs font-semibold uppercase tracking-widest text-lime">{event.category} · {event.code}</p>
        <h3 className="mt-1 relative text-2xl font-bold !text-white">{event.name}</h3>
      </header>
      <div className="flex flex-1 flex-col gap-1 border-b border-dashed border-slate-200 px-6 py-5 text-sm text-slate-600">
        <p className="font-medium text-slate-900">{formatDate(event.startsAt)}</p>
        <p>{event.venue}</p>
        <p className="mt-2 flex justify-between">
          <span className="text-lg font-semibold text-slate-800">{formatPrice(event.price)}</span>
          <span className={event.seatsAvailable <= 10 ? 'font-semibold text-rose-300' : ''}>
            {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </p>
      </div>
      <form onSubmit={submit} noValidate className="flex flex-wrap items-end gap-3 px-6 py-5">
        <label className="label w-24">
          Tickets
          <input
            className="input mt-1" type="number" min={1} max={event.seatsAvailable} step={1} required
            disabled={disabled} value={tickets} onChange={(e) => setTickets(Number(e.target.value))}
          />
        </label>
        <button className="btn-primary flex-1" disabled={disabled || busy}>
          {started ? 'Already started' : soldOut ? 'Sold out' : 'Book'}
        </button>
        {error && <p role="alert" className="w-full text-xs text-rose-300">{error}</p>}
      </form>
      {adminActions && <div className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 p-4">{adminActions}</div>}
    </article>
  );
}
