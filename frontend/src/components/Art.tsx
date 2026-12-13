// Original artwork drawn with SVG, so the page needs no image files.

/** A ticket stub with a short call to action printed on it. */
// Each message is split into two lines so it fits on the ticket.
const MESSAGES = { book: ['BOOK', 'NOW'], get: ['GET YOUR', 'TICKET'] };

export function TicketArt({ message = 'book', className = '' }: { message?: keyof typeof MESSAGES; className?: string }) {
  const [first, second] = MESSAGES[message];
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true">
      <g transform="rotate(-18 120 100)">
        <path d="M30 55h180v30a15 15 0 0 0 0 30v30H30v-30a15 15 0 0 0 0-30z" fill="#d9f94f" />
        <path d="M165 62v76" stroke="#15152b" strokeWidth="3" strokeDasharray="6 7" />
        <g textAnchor="middle" fontWeight="800" fill="#15152b" fontSize={message === 'book' ? 30 : 21}>
          <text x="106" y="96">{first}</text>
          <text x="106" y={message === 'book' ? 128 : 122}>{second}</text>
        </g>
        <text x="188" y="111" textAnchor="middle" fontSize="28" fill="#15152b">★</text>
      </g>
    </svg>
  );
}

export function SeatsArt({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="320" height="220" fill="#22223f" />
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 9 }, (_, seat) => (
          <rect key={`${row}-${seat}`} x={seat * 38 - (row % 2) * 16} y={40 + row * 40} width="30" height="30" rx="10"
            fill={(row * 3 + seat) % 7 === 0 ? '#d9f94f' : '#4a4a75'} />
        )),
      )}
    </svg>
  );
}

export function StageArt({ className = '' }) {
  return (
    <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="320" height="220" fill="#1d1d38" />
      <path d="M60 0 10 180h120zM260 0l-70 180h120z" fill="#8b6cf0" opacity=".35" />
      <path d="M160 0l-55 180h110z" fill="#d9f94f" opacity=".25" />
      <rect x="40" y="150" width="240" height="18" rx="4" fill="#8b6cf0" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={i * 25} cy={212 - (i % 3) * 6} r="17" fill="#0f0f20" />
      ))}
    </svg>
  );
}
