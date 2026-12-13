import type { FormEvent } from 'react';
import { CATEGORIES, type EventItem } from '../types';

/** <input type="datetime-local"> needs local time without a time zone. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

interface Props {
  event?: EventItem; // present when editing
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
}

export function EventForm({ event, onSave, onClose }: Props) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    onSave({
      ...f,
      startsAt: new Date(f.startsAt).toISOString(),
      price: Number(f.price),
      // Seats are only set on creation. Editing them here could overwrite bookings made meanwhile.
      ...(!event && { seatsAvailable: Number(f.seatsAvailable) }),
    });
  };

  const field = (label: string, name: keyof EventItem, props: object = {}) => (
    <label className="label">
      {label}
      <input className="input mt-1" name={name} defaultValue={event?.[name]} required {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="card mb-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <h3 className="font-bold sm:col-span-2 lg:col-span-4">{event ? `Edit ${event.name}` : 'New event'}</h3>
      {field('Event code', 'code')}
      {field('Name', 'name')}
      {field('Venue', 'venue')}
      <label className="label">
        Category
        <select className="input mt-1" name="category" defaultValue={event?.category}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {field('Date and time', 'startsAt', { type: 'datetime-local', defaultValue: event && toLocalInput(event.startsAt) })}
      {field('Ticket price (₹)', 'price', { type: 'number', min: 0, step: '0.01' })}
      {!event && field('Seats', 'seatsAvailable', { type: 'number', min: 0, step: 1 })}
      <div className="flex items-end gap-2">
        <button className="btn-primary">Save</button>
        <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
      </div>
    </form>
  );
}
