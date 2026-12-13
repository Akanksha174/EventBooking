import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { BookingCard } from '../components/BookingCard';
import { PageBanner } from '../components/Panel';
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
      <PageBanner title="My bookings" subtitle="Your tickets, past and upcoming." />
      {banner}
      {bookings === null && <p className="text-slate-500">Loading…</p>}
      {bookings?.length === 0 && <p className="text-slate-500">You have not booked anything yet.</p>}
      <div className="space-y-4">
        {bookings?.map((b) => <BookingCard key={b.id} booking={b} onCancel={() => cancel(b.id)} />)}
      </div>
    </>
  );
}
