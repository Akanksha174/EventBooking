// Original artwork drawn with SVG, so the page needs no image files.

/** A ticket stub with a short call to action printed on it. */
// Each message is split into two lines so it fits on the ticket.
const MESSAGES = { book: ['BOOK', 'NOW'], get: ['GET YOUR', 'TICKET'] };

export function TicketArt({ message = 'book', className = '' }: { message?: keyof typeof MESSAGES; className?: string }) {
  const [first, second] = MESSAGES[message];
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true">
      <g transform="rotate(-18 120 100)">
        <path d="M30 55h180v30a15 15 0 0 0 0 30v30H30v-30a15 15 0 0 0 0-30z" fill="#d7fa48" />
        <path d="M165 62v76" stroke="#151428" strokeWidth="3" strokeDasharray="6 7" />
        <g textAnchor="middle" fontWeight="800" fill="#151428" fontSize={message === 'book' ? 30 : 21}>
          <text x="106" y="96">{first}</text>
          <text x="106" y={message === 'book' ? 128 : 122}>{second}</text>
        </g>
        <text x="188" y="111" textAnchor="middle" fontSize="28" fill="#151428">★</text>
      </g>
    </svg>
  );
}
