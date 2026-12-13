# Showtime: Event Ticket Booking System

A full-stack TDD kata. Users book and cancel tickets; admins manage events and seats.

![Events page](docs/events.png)

**Stack:** Node.js, TypeScript, Express, SQLite, JWT · React, Tailwind CSS, Vite · Vitest, Supertest, Testing Library

## Run it

Needs Node.js 22.13 or newer. Use two terminals.

```bash
# Terminal 1: API on http://localhost:3000
cd backend
npm install
npm run setup   # creates .env with a random secret
npm run seed    # creates the admin account and sample events
npm run dev

# Terminal 2: app on http://localhost:5173
cd frontend
npm install
npm run dev
```

Admin login: `admin@example.com` / `Admin@12345` (local demo only; change it in `backend/.env` before seeding).
Node may print "SQLite is an experimental feature". This is expected.

## Test it

```bash
cd backend && npm run coverage
cd frontend && npm test
```

At the last run: 54 backend tests passing (100% line coverage, 96% branch coverage, start-up scripts excluded)
and 6 frontend tests passing. The frontend tests cover the Book and Cancel button rules, not whole pages.

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
| --- | --- | --- |
| `POST /api/auth/register`, `/login` | anyone | Get a token |
| `GET /api/events` | user | Upcoming events |
| `GET /api/events/search` | user | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST /api/events` | admin | Create |
| `PUT /api/events/:id`, `DELETE /api/events/:id` | admin | Update, delete |
| `POST /api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| `POST /api/events/:id/book` | user | `{ "tickets": 2 }` |
| `GET /api/bookings` | admin | All bookings with event and customer |
| `GET /api/bookings/me` | user | Own bookings |
| `POST /api/bookings/:id/cancel` | owner | Cancel before the event starts |

## Design

`routes` (HTTP and validation) → `services` (business rules) → `repositories` (SQL)

Choices made where the brief did not say:

- Registration always creates a normal user. The admin is created by the seed script.
- An event with any booking cannot be deleted, so booking history stays intact.
- Money is stored as whole paise to avoid rounding errors.
- The edit form does not change seat counts; "Add seats" does.

## My AI usage

Claude (Anthropic) generated the initial backend, frontend, tests, commit history and this README.
Commits made by Claude are marked as such.

<!-- Add your own notes: what you reviewed, changed and learned. -->
