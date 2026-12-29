const request = require("supertest");
const app = require("../src/app");
const db = require("../src/db");
const { sign } = require("../src/auth");
let server, show, seats;

beforeAll(() => {
  server = app.listen(0);
});
afterAll(async () => {
  server.close();
  await db.$disconnect();
});

beforeEach(async () => {
  await db.$executeRawUnsafe(
    'TRUNCATE "SeatClaim","BookingSeat","Booking","Show","Seat","Layout","User" RESTART IDENTITY CASCADE',
  );
  const layout = await db.layout.create({
    data: {
      name: "T",
      seats: {
        create: [
          { row: "A", number: 1 },
          { row: "A", number: 2 },
        ],
      },
    },
    include: { seats: true },
  });
  seats = layout.seats.map((s) => s.id);
  show = await db.show.create({
    data: {
      title: "T",
      priceInPaise: 100,
      layoutId: layout.id,
      startsAt: new Date(Date.now() + 864e5),
    },
  });
});

async function token(name) {
  const u = await db.user.create({
    data: { email: `${name}@t.com`, passwordHash: "x" },
  });
  return sign(u);
}
const post = (url, t, body) =>
  request(server)
    .post(`/api${url}`)
    .set("Authorization", `Bearer ${t}`)
    .send(body);
const hold = (t, seatIds = [seats[0]]) =>
  post("/bookings", t, { showId: show.id, seatIds });
const expire = async () => {
  const past = new Date(Date.now() - 1000);
  await db.booking.updateMany({ data: { expiresAt: past } });
  await db.seatClaim.updateMany({ data: { expiresAt: past } });
};

test("50 simultaneous requests for one seat: exactly one wins", async () => {
  const tokens = await Promise.all(
    Array.from({ length: 50 }, (_, i) => token(`u${i}`)),
  );
  const results = await Promise.all(tokens.map((t) => hold(t)));
  const codes = results.map((r) => r.status);
  expect(codes.filter((c) => c === 201)).toHaveLength(1);
  expect(codes.filter((c) => c === 409)).toHaveLength(49);
  expect(await db.seatClaim.count()).toBe(1);
  expect(await db.booking.count()).toBe(1);
}, 30000);

test("multi-seat hold is all or nothing", async () => {
  await hold(await token("a"), [seats[1]]).expect(201);
  await hold(await token("b"), seats).expect(409);
  expect(await db.seatClaim.count()).toBe(1);
});

test("expired hold cannot be paid and can be retaken", async () => {
  const a = await token("a");
  const first = await hold(a).expect(201);
  await expire();
  await post(`/bookings/${first.body.id}/pay`, a).expect(410);
  await hold(await token("b")).expect(201);
});

test("only the owner can pay, and cancel frees the seat", async () => {
  const a = await token("a");
  const b = await token("b");
  const { body } = await hold(a).expect(201);
  await post(`/bookings/${body.id}/pay`, b).expect(404);
  await post(`/bookings/${body.id}/pay`, a).expect(200);
  await hold(b).expect(409);
  await post(`/bookings/${body.id}/cancel`, a).expect(200);
  await hold(b).expect(201);
});

test("normal users cannot create shows", async () => {
  await post("/shows", await token("a"), {}).expect(403);
});

test("one user gets only one active hold, even with two clicks at once", async () => {
  const a = await token("a");
  const results = await Promise.all([hold(a, [seats[0]]), hold(a, [seats[1]])]);
  expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
});

test("bad input gets a clear error, not a server crash", async () => {
  await request(server)
    .post("/api/auth/register")
    .send({ email: 123, password: "longenough" })
    .expect(400);
  await request(server).get("/api/shows/99999999999/seats").expect(400);
});
