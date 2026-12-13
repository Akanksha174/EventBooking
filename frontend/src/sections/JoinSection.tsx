import { TicketArt } from '../components/Art';

export function JoinSection({ onGetTickets }: { onGetTickets: () => void }) {
  return (
    <section id="join" className="grid items-center gap-8 py-8 md:grid-cols-2">
      <div>
        <h2 className="text-3xl font-extrabold sm:text-4xl">Decide to join<br />the event</h2>
        <p className="mt-4 max-w-md text-slate-600">
          Pick how many tickets you need and book in seconds. Plans changed? Cancel any time before the event starts.
        </p>
        <button className="btn-primary mt-6" onClick={onGetTickets}>
          Get tickets <span aria-hidden="true">↗</span>
        </button>
      </div>
      <TicketArt message="get" className="mx-auto w-full max-w-sm" />
    </section>
  );
}
