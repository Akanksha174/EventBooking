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
Claude (Anthropic) was used to generate the initial backend, frontend, and tests.
## Prompt that i gave with my desired UI/UX
Single Page Event Booking Application

I want you to build a fully functional **Single Page Application (SPA) for an Event Booking and Ticket Management System**.

I have attached reference screenshots. Follow their layout, colors, typography, spacing, gradients, buttons and overall visual appearance closely. Do not replace the design with a generic event-booking template.

## 1. Most Important Requirement: Single Page Application

The entire application must work as a single-page experience.

**Do not create separate pages or routes for:**
- Homepage
- Event listing
- Event booking
- Event details
- Ticket selection

Instead, all these sections must exist within one continuous, vertically scrollable landing page.

When a user clicks a button such as "Get tickets", the page should smoothly scroll down to the event booking section below. It must not navigate to another page, open a new route or reload the application.

Use section IDs, smooth scrolling and appropriate React state management to achieve this.

The application should have two main interface states:

1. Login / Registration interface before authentication.
2. Main event discovery and booking landing page after successful authentication.

The login interface is an authentication view, not a separate website or a conventional multi-page navigation system.

## 2. Login and Registration Screen

Use my FIRST attached screenshot as the primary and strict visual reference.

Recreate the same split-screen layout:

**Left section:**
- Purple gradient background.
- Showtime/VibePass branding at the top.
- Bright lime-green ticket illustrations.
- Main heading: "Your next great night starts here."
- Supporting text: "Concerts, conferences, sports and theatre in one place."

**Right section:**
- Dark navy/purple background.
- No navigation bar.
- Simple "Back to home" text link.
- Heading: "Welcome back".
- Subtitle: "Sign in to book your tickets."
- Toggle between "Sign in" and "Create account".
- Email and password inputs.
- Show/hide password functionality.
- Purple login button.

Keep the same visual proportions, rounded corners, spacing, typography and color scheme as the reference.

Registration should appear in the same authentication interface by switching the form when the user clicks "Create account". Do not redirect to another registration page.

After successful login, replace the authentication view with the main landing page without a full browser reload.

## 3. Main Landing Page After Login

Use my SECOND attached screenshot as the reference for the first section of the authenticated landing page.

### Section A: Hero – Book and Explore Upcoming Events

- Full-width purple gradient banner.
- Dark navy background around the banner.
- Large centered heading:

"Book and explore upcoming events"

Highlight the word "events" in bright lime green.

- Add the ticket illustration on the left side.
- On the right side, create a dark rounded countdown card.
- Display the next upcoming event name, date and countdown timer.
- Include a lime-green "Book your seat" button.

The countdown must be dynamic and based on the next upcoming event stored in the database.

## 4. Section B: Decide to Join the Event

Use my THIRD attached screenshot as the exact visual reference.

This section must appear directly below the hero section on the SAME landing page.

**Left side:**
- Heading: "Decide to join the event"
- Description: "Pick how many tickets you need and book in seconds. Plans changed? Cancel any time before the event starts."
- Purple "Get tickets" button.

**Right side:**
- Large, bright lime-green ticket illustration with "GET YOUR TICKET" text.

When users click "Get tickets", smoothly scroll down to Section C below.

Important: Do not open a new page, create a separate booking screen or redirect the user.

## 5. Section C: Event Booking Section

Use my FOURTH attached screenshot as the visual reference.

This section must be directly below the "Decide to join the event" section.

Keep the dark navy background, purple event cards, colorful gradient card headers and lime-green accents.

### Event Search and Filters

Include the following filters in a compact search panel:

- Event name
- Venue
- Category dropdown
- From date
- To date
- Minimum price
- Maximum price
- Search button
- Clear button

The search and filter functionality must work with actual event data.

### Event Cards

Display upcoming events in a responsive grid.

Each event card should contain:
- Event category and event ID.
- Event title.
- Date and time.
- Venue.
- Ticket price.
- Available seats.
- Ticket quantity input.
- Book button.

Users should be able to select the number of tickets directly inside the event card.

Do not create a separate event details or ticket selection page.

### Booking Validation

The Book button must:
- Be disabled when the event is sold out.
- Be disabled when the event has already started.
- Prevent users from selecting more tickets than the available seats.
- Validate ticket quantity before confirming a booking.

After successful booking, show a confirmation modal or inline success message with the booking ID and ticket information.

## 6. My Bookings

Add a My Bookings section within the same authenticated SPA.

Do not create a separate My Bookings page or route.

Display:
- Booking ID.
- Event name.
- Event date.
- Number of tickets.
- Total amount.
- Booking status.

Include a Cancel button for bookings that are still eligible for cancellation.

After cancellation, update the booking status and restore the corresponding seats to the event's available inventory.

## 7. Admin Functionality

Provide role-based access for administrators.

The admin interface should also be integrated into the same SPA rather than creating a separate multi-page application.

Administrators should be able to:
- Add new events.
- Update existing events.
- Delete events.
- Add seats to existing events.
- View event availability.
- View booking records.

Use forms, modals or expandable sections for event management.

Only authenticated administrators should have access to these controls.

## 8. Design System

Follow the attached screenshots consistently.

**Color palette:**
- Dark navy: #151428
- Deep purple: #211D40
- Purple: #8057E5
- Gradient purple: #8B52F0
- Lime green: #D7FA48
- White: #FFFFFF

Use:
- Bold, modern typography.
- Rounded event cards.
- Purple gradient banners.
- Lime-green primary highlights.
- Dark backgrounds.
- Soft borders and subtle shadows.
- Smooth scrolling and subtle hover animations.

Do not introduce unrelated colors or change the visual identity.

The interface must also be responsive on desktop, tablet and mobile screens.

## 9. Technical Requirements

Build the frontend using React.js.

Use the existing project technology stack and structure where possible. Do not unnecessarily replace or recreate working components.

Implement:
- React state management.
- Client-side authentication state.
- Role-based access control.
- API integration.
- Dynamic event rendering.
- Functional search and filtering.
- Booking and cancellation logic.
- Database-backed seat availability.

Use the existing backend and database if already configured. Do not use hardcoded dummy data as a substitute for the actual booking functionality.

## 10. Final Instructions – Please Follow Carefully

These requirements are especially important:

1. There must be ONE continuous authenticated landing page.
2. The hero, "Decide to join" section and event booking section must be arranged vertically on that page.
3. Clicking "Get tickets" must smoothly scroll down to the event listing and booking section.
4. Booking must happen directly within the event cards.
5. Do not redirect users to a separate event details or booking page.
6. The login screen must have no navigation bar and must closely follow my first screenshot.
7. Switching between Sign in and Create account must happen within the same authentication interface.
8. Preserve the purple, navy and lime-green visual identity from my screenshots.
9. Keep all required user and admin functionalities working.
10. Do not redesign the supplied reference layouts based on your own assumptions.

Before implementing, inspect the existing project and attached screenshots. Preserve existing working functionality and modify only what is necessary.

**The most important thing: I want a single-page, vertically scrollable event-booking experience, not a collection of separate pages.**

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

