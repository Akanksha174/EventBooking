import { api } from '../api';
import { BookingCard } from '../components/BookingCard';
import type { Booking } from '../types';
import { useNotice } from '../useNotice';

export function BookingsSection({ bookings, onChanged }: { bookings: Booking[] | null; onChanged: () => Promise<unknown> }) {
  const { run, banner } = useNotice();

  const cancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return;
    await run(() => api(`/bookings/${id}/cancel`, 'POST'), `Booking #${id} cancelled`);
    await onChanged(); // the seats go back to the event
  };

  return (
    <section id="bookings">
      <h2 className="mb-5 text-3xl font-extrabold">My bookings</h2>
      {banner}
      {bookings === null && <p className="text-slate-500">Loading…</p>}
      {bookings?.length === 0 && <p className="text-slate-500">You have not booked anything yet.</p>}
      <div className="space-y-4">
        {bookings?.map((b) => <BookingCard key={b.id} booking={b} onCancel={() => cancel(b.id)} />)}
      </div>
    </section>
  );
}
