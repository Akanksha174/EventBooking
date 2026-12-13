# Showtime: Event Ticket Booking System

A full-stack TDD kata. Users book and cancel tickets; admins manage events and seats.

![Events page](docs/)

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
Claude (Anthropic) was used to generate the initial backend, frontend, and tests.

## My Own Review and Changes

After reviewing the initial AI-generated implementation, I identified areas where the business logic, validation and error handling could be improved. I worked on the following changes:

### 1. Backend Logic Improvements

- **Admin booking management:** Implemented an admin-only `GET /api/bookings` endpoint by updating `backend/src/routes/bookingRoutes.ts`, `backend/src/services/bookingService.ts` and `backend/src/repositories/bookingRepository.ts`. The endpoint retrieves booking records along with relevant event and user information. Added role-based authorization to prevent regular users from accessing all booking records.

- **Seat availability protection:** Updated `backend/src/routes/eventRoutes.ts` to prevent administrators from modifying available seats through the general event update API. Seat inventory is managed separately through the Add Seats endpoint, protecting existing booking records from accidental changes.

- **Search and filter validation:** Improved event search validation in `backend/src/routes/eventRoutes.ts`. Added checks to reject invalid date ranges and price ranges, such as a starting date after the ending date or a minimum price greater than the maximum price.

### 2. Frontend Improvements

- **Authentication error handling:** Improved `loadSession()` in `frontend/src/api.ts` to handle corrupted or invalid local storage data safely. Invalid sessions are cleared instead of causing the application to crash during initialization.

- **Admin booking error handling:** Updated `frontend/src/pages/LandingPage.tsx` to prevent admin booking API errors from being silently ignored. This makes backend integration problems easier to identify and debug.

### 3. Tests Added and Updated

I extended the existing test coverage to verify the following scenarios:
- Admin users can retrieve all booking records, while normal users receive an unauthorized response.
- Event updates cannot overwrite available seat counts.
- Invalid event search date and price ranges are rejected.
- Simultaneous booking requests cannot exceed the available seat inventory.
- Invalid authentication sessions are handled without crashing the frontend.

### 4. Bugs Identified and Fixed

- Identified a missing backend endpoint that prevented administrators from retrieving all booking records.
- Identified a validation gap that allowed seat availability to be modified through the general event update operation.
- Identified missing cross-field validation in event search filters.
- Identified an authentication session parsing issue that could crash the frontend when local storage contained invalid JSON.
- Improved error visibility so that admin booking API failures can be identified instead of being silently ignored.

These changes helped me improve my understanding of backend business logic, REST API development, role-based authorization, frontend-backend integration, validation and automated testing.

