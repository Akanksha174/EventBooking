import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { SeatsArt, StageArt, TicketArt } from '../components/Art';
import { Panel } from '../components/Panel';
import { formatDate, timeLeft } from '../format';
import type { EventItem } from '../types';

const Arrow = () => <span aria-hidden="true">↗</span>;

/** The next upcoming event with a live countdown. Events are only visible to logged-in users. */
function NextEvent({ loggedIn }: { loggedIn: boolean }) {
  const [next, setNext] = useState<EventItem>();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (loggedIn) api<EventItem[]>('/events').then((events) => setNext(events[0])).catch(() => {});
  }, [loggedIn]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const left = next && timeLeft(next.startsAt, now);

  return (
    <div className="flex flex-col justify-between gap-5 rounded-3xl border border-white/20 bg-night/60 p-6 backdrop-blur">
      <p className="text-sm text-slate-600">
        {next ? <>Next up: <strong className="text-slate-900">{next.name}</strong>, {formatDate(next.startsAt)}</>
          : 'Concerts, conferences, sport and theatre. Log in to see what is coming up.'}
      </p>
      {left && (
        <dl className="flex gap-8">
          {Object.entries(left).map(([unit, value]) => (
            <div key={unit}>
              <dd className="text-4xl font-bold">{String(value).padStart(2, '0')}</dd>
              <dt className="text-xs uppercase tracking-widest text-slate-500">{unit}</dt>
            </div>
          ))}
        </dl>
      )}
      <Link to="/events" className="btn-lime flex justify-between">Book your seat <Arrow /></Link>
    </div>
  );
}

export function HomePage({ loggedIn }: { loggedIn: boolean }) {
  return (
    <div className="space-y-24">
      <section>
        <Panel className="rounded-3xl px-6 py-14 sm:px-10">
          <h1 className="text-center text-4xl font-extrabold leading-tight sm:text-6xl">
            Book and explore<br />upcoming <span className="text-lime">events</span>
          </h1>
          <div className="mt-10 grid items-center gap-6 md:grid-cols-[1fr_1.4fr]">
            <TicketArt message="book" className="h-48 w-full drop-shadow-2xl motion-safe:animate-float" />
            <NextEvent loggedIn={loggedIn} />
          </div>
        </Panel>
      </section>

      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Decide to join<br />the event</h2>
          <p className="mt-4 max-w-md text-slate-600">
            Pick how many tickets you need and book in seconds. Plans changed? Cancel any time before the event starts.
          </p>
          <Link to="/events" className="btn-primary mt-6 inline-block">Get tickets <Arrow /></Link>
        </div>
        <TicketArt message="get" className="mx-auto w-full max-w-sm" />
      </section>

      <section>
        <h2 className="mb-6 text-3xl font-extrabold sm:text-4xl">Discover upcoming events</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="flex-1 rounded-3xl bg-indigo-600 p-6 text-white">
              <h3 className="text-lg font-bold">Find your venue</h3>
              <p className="mt-2 text-sm opacity-90">Search by name, venue, category, date range or price.</p>
            </div>
            <Link to="/events" className="btn-lime flex justify-between py-4">Explore events <Arrow /></Link>
          </div>
          <SeatsArt className="h-56 w-full rounded-3xl" />
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-[1.6fr_1fr]">
          <StageArt className="h-64 w-full rounded-3xl" />
          <div className="flex flex-col justify-between gap-4 rounded-3xl bg-lime p-6 text-night">
            <p className="font-semibold">Live music, big talks, match days and stage plays, all in one place.</p>
            <Link to="/events" className="btn-primary text-center">Explore <Arrow /></Link>
          </div>
        </div>
      </section>

      <section>
        <Panel className="rounded-3xl p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-extrabold">Get your<br />first ticket</h2>
              <Link to="/events" className="btn-lime mt-5 inline-block">Get ticket <Arrow /></Link>
            </div>
            <TicketArt message="book" className="w-48 drop-shadow-2xl motion-safe:animate-float" />
          </div>
        </Panel>
      </section>
    </div>
  );
}
