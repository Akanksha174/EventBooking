import { formatDate, formatPrice } from '../format';
import type { BookingRecord, EventItem } from '../types';

const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
  <div className="overflow-x-auto p-4 pt-0">
    <table className="w-full text-left text-sm">
      <thead className="text-slate-500">
        <tr>{head.map((h) => <th key={h} className="whitespace-nowrap py-2 pr-4 font-medium">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]} className="border-t border-slate-200">
            {row.map((cell, i) => <td key={i} className="whitespace-nowrap py-2 pr-4">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Read-only overview for administrators. Events are edited on their cards above. */
export function AdminSection({ events, records }: { events: EventItem[]; records: BookingRecord[] | null }) {
  return (
    <section id="admin" className="space-y-4">
      <h2 className="text-3xl font-extrabold">Admin overview</h2>
      <details className="card">
        <summary className="cursor-pointer p-4 font-semibold">Seat availability ({events.length} upcoming events)</summary>
        <Table
          head={['Code', 'Event', 'Date', 'Seats left']}
          rows={events.map((e) => [e.code, e.name, formatDate(e.startsAt), e.seatsAvailable])}
        />
      </details>
      {records && (
        <details className="card">
          <summary className="cursor-pointer p-4 font-semibold">Booking records ({records.length})</summary>
          <Table
            head={['Booking', 'Customer', 'Event', 'Tickets', 'Total', 'Status']}
            rows={records.map((r) => [`#${r.id}`, `${r.userName} (${r.userEmail})`, r.eventName, r.tickets, formatPrice(r.totalPrice), r.status])}
          />
        </details>
      )}
    </section>
  );
}
