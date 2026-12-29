# ReserveX: seat-hold ticket booking

![tests](https://github.com/arjunawasthi07/ReserveX/actions/workflows/test.yml/badge.svg)

A seat booking app where two people can never get the same seat, and every
screen updates live.

**Live:** https://reserve-x-n2ye.vercel.app
**Demo login:** guest@example.com / guest12345

The free server sleeps when idle, so the first load can take about a minute.

![Seat map](docs/seatmap.png)

## Features
- Hold up to 6 seats for 5 minutes, then pay (simulated) or cancel
- Unpaid holds expire automatically
- Seat changes appear live on other screens
- Admin can create seat layouts and shows
- Ticket-style show listing and a theatre seat map

## Tech
React, Tailwind CSS, Node.js, Express, Prisma, PostgreSQL, Redis, Socket.IO,
Jest, Playwright, Docker, GitHub Actions. Hosted on Vercel, Render and Neon.

## Architecture

```mermaid
flowchart LR
  U[Browser: React] -->|REST| A[API servers: Express]
  A -->|live seat updates| U
  A --> P[(PostgreSQL: bookings and seat claims)]
  A <-->|events and rate limits| R[(Redis: optional)]
```

## How double booking is prevented
A unique index on (showId, seatId) lets only one request claim a seat.
A multi-seat hold runs in a transaction, so all seats are held or none.
To allow one active hold per user per show, the user's row is locked while
the hold is created.

## Tests
Seven API tests run on every push, including 50 simultaneous requests for one
seat, where exactly one succeeds.

A Playwright browser test checks that one user's hold and payment appear
live on another user's screen.

## Running multiple servers
With `REDIS_URL` set, API servers share live seat updates and rate limit
counts through Redis. Tested locally with two servers.

## Abuse protection
- Limits on repeated failed logins and on hold requests
- One active hold per user per show

## Load test (local machine)
Seat map API, 50 concurrent connections for 20 seconds (autocannon):
about 875 requests/sec, median latency 53 ms, 99th percentile 102 ms.

## Run locally
1. Start the databases with Docker (Redis is optional):
   - `docker run --name seats-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16`
   - `docker run --name seats-redis -p 6379:6379 -d redis:7`
2. Create `server/.env` with DATABASE_URL, JWT_SECRET, CLIENT_URL, PORT,
   ADMIN_PASSWORD and, for Redis, REDIS_URL.
3. In `server`: `npm i`, `npx prisma migrate dev`, `node prisma/seed.js`, `npm run dev`
4. In `client`: create `.env` with VITE_API_URL, then `npm i` and `npm run dev`

## Known limits
- Payment is simulated
- The live demo runs one server without Redis
- The login token is stored in localStorage
- `npm audit` reports issues inside Prisma 6 tooling; fixing them needs a major upgrade