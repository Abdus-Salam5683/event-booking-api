# Event & Ticket Booking Platform (Backend)

A modular REST API for publishing community events, booking tickets with live seat counts, and managing bookings. Built with Express 5, TypeScript (strict), raw SQL on PostgreSQL and JWT authentication.

- **Live API:** `https://<your-project>.vercel.app`
- **Interview video:** `<add your Google Drive / YouTube (unlisted) link here>`

## Tech stack

| Area | Choice |
| --- | --- |
| Runtime | Node.js 22 LTS |
| Language | TypeScript (strict mode) |
| Framework | Express 5 |
| Database | PostgreSQL with the native `pg` Pool, raw parameterized SQL (no ORM) |
| Auth | `jsonwebtoken` + `bcrypt` (10 salt rounds) |
| Validation | Zod, through a reusable `validateRequest` middleware |
| Errors | Custom `AppError` class + one global error handler |
| Build / deploy | `tsup` bundle, deployed on Vercel |

## Features

- Sign up as an `attendee` or `organizer`, log in and receive a JWT (`{ id, role }`).
- Organizers create, update and delete their own events. `organizer_id` is always taken from the token.
- Anyone can browse events and search by title or description (`?search=`, case-insensitive).
- Logged-in users book tickets. Price is calculated on the server and seats are reserved in a single SQL statement, so two requests can never buy the same last seat.
- Users see their own booking history and can cancel upcoming bookings. Cancelling gives the seats back.
- Changing `total_seats` recalculates `available_seats` from the confirmed tickets already sold.
- An event with confirmed bookings cannot be deleted. Cancelled bookings are removed with the event (cascade).
- Business rules are also enforced in the database with `CHECK`, `UNIQUE`, `NOT NULL` and foreign keys.

## Architecture

Each feature lives in its own module and every request goes through the same layers:

```
route  →  controller  →  service  →  repository  →  PostgreSQL
(path +    (req/res     (business    (the only layer
 guards)    only)        rules)       that runs SQL)
```

```
├── README.md
├── schema.sql
├── scripts/setup-db.ts          # applies schema.sql (npm run db:setup)
└── src/
    ├── app.ts                   # express app, routes, 404 + error handler
    ├── server.ts                # starts the server locally, exports app for Vercel
    ├── config/                  # env variables, pg Pool
    ├── middleware/              # auth, validateRequest, globalErrorHandler, notFound, req.user typing
    ├── utils/                   # AppError, sendResponse, jwt helpers, shared Zod schemas
    └── modules/
        ├── auth/                # auth.route / controller / service / repository / validation
        ├── event/               # event.route / controller / service / repository / validation
        └── booking/             # booking.route / controller / service / repository / validation
```

## Getting started

```bash
git clone <repo-url>
cd event-booking-api
npm install
cp .env.example .env          # then fill in the values
npm run db:setup              # creates the tables from schema.sql
npm run dev                   # http://localhost:5000
```

Environment variables:

| Name | Example | Notes |
| --- | --- | --- |
| `PORT` | `5000` | Local port |
| `DATABASE_URL` | `postgresql://user:pass@host/db?sslmode=require` | Neon / Supabase / local Postgres |
| `JWT_SECRET` | long random string | Required |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |

Scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with `tsx` in watch mode |
| `npm run build` | Bundle to `dist/` with `tsup` |
| `npm start` | Run the built server (`dist/server.js`) |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run db:setup` | Apply `schema.sql` to `DATABASE_URL` |

## Database

Three tables: `users`, `events`, `bookings`. See [`schema.sql`](./schema.sql) for the full definition.

- `users.role` is limited to `attendee` / `organizer`, `users.email` is unique.
- `events.total_seats > 0`, `0 <= available_seats <= total_seats`, `price >= 0` (`NUMERIC(10,2)`).
- `bookings.tickets_booked > 0`, `status` is `confirmed` or `cancelled`.
- `bookings.event_id` uses `ON DELETE CASCADE`.

## API

Base URL: `/api/v1`. Protected routes accept `Authorization: Bearer <token>` or `Authorization: <token>`.

| # | Method | Endpoint | Access |
| --- | --- | --- | --- |
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` (`?search=`) | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer who owns the event |
| 7 | DELETE | `/events/:id` | Organizer who owns the event |
| 8 | POST | `/bookings` | Attendee or organizer |
| 9 | GET | `/bookings` | Any logged-in user (own bookings) |
| 10 | PATCH | `/bookings/:id/cancel` | Owner of the booking |

Success responses:

```json
{ "success": true, "message": "Operation description", "data": {} }
```

Error responses:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Status codes: `400` validation / business rule, `401` missing or invalid token, `403` wrong role or not the owner, `404` not found, `409` duplicate email or booking already cancelled, `500` unexpected error (no stack traces or SQL errors are sent to the client).

## Deployment (Vercel)

```bash
npm run build
npm i -g vercel
vercel login
vercel --prod
```

Add `DATABASE_URL`, `JWT_SECRET` and `JWT_EXPIRES_IN` in the Vercel project settings before deploying. `vercel.json` points to the bundled `dist/server.js`.
