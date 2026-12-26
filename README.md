# ReserveX: seat-hold ticket booking

![tests](https://github.com/arjunawasthi07/ReserveX/actions/workflows/test.yml/badge.svg)

**Live:** https://reserve-x-n2ye.vercel.app
**Demo login:** guest@example.com / guest12345
The free server sleeps when idle, so the first load can take about a minute.

## Features
- Hold up to 6 seats for 5 minutes, then pay (simulated) or cancel
- Seat changes appear live on other screens
- Admin can create layouts and shows

## Tech
React, Tailwind, Node.js, Express, Prisma, PostgreSQL, Socket.IO, Jest

## How double booking is prevented
A unique index on (showId, seatId) lets only one request claim a seat.
A test sends 50 requests for one seat and exactly one succeeds.

## Run locally
1. Start PostgreSQL and create `server/.env` with DATABASE_URL, JWT_SECRET,
   CLIENT_URL, PORT and ADMIN_PASSWORD.
2. In `server`: `npm i`, `npx prisma migrate dev`, `node prisma/seed.js`, `npm run dev`
3. In `client`: create `.env` with VITE_API_URL, then `npm i` and `npm run dev`
 ## Load test (local machine)
Seat map API, 50 concurrent connections for 20 seconds (autocannon):
about 875 requests/sec, median latency 53 ms, 99th percentile 102 ms.

## Abuse protection
- Limits on repeated failed logins and on hold requests
- One active hold per user per show

## Known limits
- Payment is simulated
- Rate limit counts are kept in memory and reset on restart
- Live events work on a single server only
- The login token is stored in localStorage