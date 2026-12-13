import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { AdminSection } from '../sections/AdminSection';
import { BookingsSection } from '../sections/BookingsSection';
import { EventsSection } from '../sections/EventsSection';
import { Hero } from '../sections/Hero';
import { JoinSection } from '../sections/JoinSection';
import { scrollToSection } from '../scroll';
import type { Booking, BookingRecord, EventItem, User } from '../types';
import { useNotice } from '../useNotice';
import { useNow } from '../useNow';

/** The one page shown after logging in. It owns the data that the sections share. */
export function LandingPage({ user, onLogOut }: { user: User; onLogOut: () => void }) {
  const isAdmin = user.role === 'admin';
  const [upcoming, setUpcoming] = useState<EventItem[] | null>(null);
  const [results, setResults] = useState<EventItem[] | null>(null);
  const [query, setQuery] = useState('');
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [records, setRecords] = useState<BookingRecord[] | null>(null);
  const { run, banner } = useNotice();
  const now = useNow();

  const refresh = useCallback(() => run(async () => {
  let recordsError: Error | undefined;
    const [all, found, mine, everyones] = await Promise.all([
      api<EventItem[]>('/events'),
      query ? api<EventItem[]>(`/events/search?${query}`) : null,
      api<Booking[]>('/bookings/me'),

            // imp A failure here must not stop the rest of the page loading
      isAdmin ? api<BookingRecord[]>('/bookings').catch((e: Error) => { recordsError = e; return null; }) : null,
    ]);
    setUpcoming(all);
    setResults(found ?? all);
    setBookings(mine);
    setRecords(everyones);
    // imp 
        if (recordsError) {
      console.error(recordsError);
      throw new Error(`Could not load booking records: ${recordsError.message}`);
    }
  }), [query, isAdmin]);
  useEffect(() => { refresh(); }, [refresh]);

  const goToEvents = () => scrollToSection('events');
  const links = [['home', 'Home'], ['events', 'Events'], ['bookings', 'My Bookings'], ...(isAdmin ? [['admin', 'Admin']] : [])];

  return (
    <>
      <header className="sticky top-0 z-40 bg-night/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-3">
          <span className="mr-3 text-xl font-extrabold">Show<span className="text-lime">time</span></span>
          {links.map(([id, label]) => (
            <button key={id} className="cursor-pointer rounded-full px-3 py-2 text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-white" onClick={() => scrollToSection(id)}>
              {label}
            </button>
          ))}
          <span className="ml-auto mr-2 text-sm text-slate-500">{user.name}{isAdmin && ' (admin)'}</span>
          <button className="btn-ghost" onClick={onLogOut}>Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-8">
        {banner}
        <Hero next={upcoming?.find((e) => Date.parse(e.startsAt) > now)} now={now} onBook={goToEvents} />
        <JoinSection onGetTickets={goToEvents} />
        <EventsSection events={results} isAdmin={isAdmin} onSearch={setQuery} onChanged={refresh} />
        <BookingsSection bookings={bookings} onChanged={refresh} />
        {isAdmin && <AdminSection events={upcoming ?? []} records={records} />}
      </main>
    </>
  );
}
