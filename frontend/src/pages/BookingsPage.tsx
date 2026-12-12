import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { BookingCard } from '../components/BookingCard';
import type { Booking } from '../types';
import { useNotice } from '../useNotice';

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const { run, banner } = useNotice();

  const load = useCallback(async () => setBookings(await api<Booking[]>('/bookings/me')), []);
  useEffect(() => { run(load); }, [load]);

  const cancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return;
    await run(() => api(`/bookings/${id}/cancel`, 'POST'), 'Booking cancelled');
    await load().catch(() => {});
  };

  return (
    <>
      <h1 className="mb-4 text-3xl font-black tracking-tight">My bookings</h1>
      {banner}
      {bookings === null && <p className="text-slate-500">Loading…</p>}
      {bookings?.length === 0 && <p className="text-slate-500">You have not booked anything yet.</p>}
      <div className="space-y-4">
        {bookings?.map((b) => <BookingCard key={b.id} booking={b} onCancel={() => cancel(b.id)} />)}
      </div>
    </>
  );
}
