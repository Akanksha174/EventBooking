import { formatDate, formatPrice, hasStarted } from '../format';
import type { Booking } from '../types';

export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: () => void }) {
  const confirmed = booking.status === 'confirmed';
  const canCancel = confirmed && !hasStarted(booking.eventStartsAt);

  return (
    <article className="card flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="text-sm text-slate-600">
        <p className="text-xs font-semibold uppercase tracking-widest text-lime">Booking #{booking.id}</p>
        <h3 className="text-xl font-medium text-slate-800">{booking.eventName}</h3>
        <p>{formatDate(booking.eventStartsAt)} · {booking.eventVenue}</p>
        <p>
          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · {formatPrice(booking.totalPrice)} ·
          booked {formatDate(booking.bookedAt)}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
          {booking.status}
        </span>
        {canCancel && <button className="btn-danger" onClick={onCancel}>Cancel</button>}
      </div>
    </article>
  );
}
