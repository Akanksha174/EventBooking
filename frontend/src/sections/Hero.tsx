import { TicketArt } from '../components/Art';
import { Panel } from '../components/Panel';
import { formatDate, timeLeft } from '../format';
import type { EventItem } from '../types';

interface Props {
  next?: EventItem;
  now: number;
  onBook: () => void;
}

/** Banner with a countdown to the next event in the database. */
export function Hero({ next, now, onBook }: Props) {
  const left = next && timeLeft(next.startsAt, now);
  return (
    <section id="home">
      <Panel className="rounded-3xl px-6 py-14 sm:px-10">
        <h1 className="text-center text-4xl font-extrabold leading-tight sm:text-6xl">
          Book and explore<br />upcoming <span className="text-lime">events</span>
        </h1>
        <div className="mt-10 grid items-center gap-6 md:grid-cols-[1fr_1.4fr]">
          <TicketArt message="book" className="h-48 w-full drop-shadow-2xl motion-safe:animate-float" />
          <div className="flex flex-col gap-5 rounded-3xl border border-white/20 bg-night/60 p-6 backdrop-blur">
            <p className="text-sm text-slate-600">
              {next ? <>Next up: <strong className="text-white">{next.name}</strong>, {formatDate(next.startsAt)}</>
                : 'Concerts, conferences, sports and theatre in one place.'}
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
            <button className="btn-lime flex justify-between" onClick={onBook}>
              Book your seat <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </Panel>
    </section>
  );
}
