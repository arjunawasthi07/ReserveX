const db = require("./db");
const { HttpError } = require("./errors");
const { emitSeats } = require("./realtime");
const HOLD_MS = 5 * 60 * 1000;

async function holdSeats(userId, showId, seatIds) {
  if (
    !Number.isInteger(showId) ||
    !Array.isArray(seatIds) ||
    !seatIds.length ||
    seatIds.length > 6 ||
    !seatIds.every(Number.isInteger)
  )
    throw new HttpError(400, "Choose 1 to 6 seats");
  // same order for everyone lowers the chance of deadlock
  const ids = [...new Set(seatIds)].sort((a, b) => a - b);
  const show = await db.show.findUnique({ where: { id: showId } });
  if (!show || show.startsAt <= new Date())
    throw new HttpError(404, "Show not available");
  const valid = await db.seat.count({
    where: { id: { in: ids }, layoutId: show.layoutId },
  });
  if (valid !== ids.length) throw new HttpError(400, "Invalid seats");
  const expiresAt = new Date(Date.now() + HOLD_MS);
  let booking;
  try {
    booking = await db.$transaction(async (tx) => {
      // lock this user's row so their requests run one at a time
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
      const active = await tx.booking.count({
        where: {
          userId,
          showId,
          status: "PENDING",
          expiresAt: { gt: new Date() },
        },
      });
      if (active)
        throw new HttpError(409, "Pay or cancel your current hold first");

      await tx.seatClaim.deleteMany({
        where: {
          showId,
          seatId: { in: ids },
          status: "HELD",
          expiresAt: { lte: new Date() },
        },
      });
      const b = await tx.booking.create({
        data: {
          userId,
          showId,
          expiresAt,
          amountInPaise: show.priceInPaise * ids.length,
          seats: { create: ids.map((seatId) => ({ seatId })) },
        },
      });
      await tx.seatClaim.createMany({
        data: ids.map((seatId) => ({
          showId,
          seatId,
          bookingId: b.id,
          expiresAt,
        })),
      });
      return b;
    });
  } catch (e) {
    // P2002: unique violation, P2034: deadlock or write conflict
    if (e.code === "P2002" || e.code === "P2034")
      throw new HttpError(409, "Seat already taken");
    throw e;
  }
  emitSeats(showId, ids, "HELD");
  return booking;
}

// pretend payment, no real money
async function charge(booking) {
  return `mock_${booking.id}`;
}

async function payBooking(userId, bookingId) {
  const booking = await db.booking.findFirst({
    where: { id: bookingId, userId },
    include: { seats: true },
  });
  if (!booking) throw new HttpError(404, "Booking not found");
  if (booking.status === "CONFIRMED") return booking;
  if (booking.status !== "PENDING" || booking.expiresAt <= new Date())
    throw new HttpError(410, "Hold expired");
  const paymentRef = await charge(booking);
  await db.$transaction(async (tx) => {
    const updated = await tx.booking.updateMany({
      where: {
        id: bookingId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      data: { status: "CONFIRMED", paymentRef },
    });
    if (updated.count !== 1) {
      const now = await tx.booking.findUnique({ where: { id: bookingId } });
      if (now.status === "CONFIRMED") return; // double click
      throw new HttpError(410, "Hold expired");
    }
    const claims = await tx.seatClaim.updateMany({
      where: { bookingId },
      data: { status: "BOOKED", expiresAt: null },
    });
    if (claims.count !== booking.seats.length)
      throw new HttpError(410, "Hold expired"); // rolls everything back
  });
  emitSeats(
    booking.showId,
    booking.seats.map((s) => s.seatId),
    "BOOKED",
  );
  return db.booking.findUnique({ where: { id: bookingId } });
}

async function cancelBooking(userId, bookingId) {
  const booking = await db.$transaction(async (tx) => {
    const r = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: { in: ["PENDING", "CONFIRMED"] },
        show: { startsAt: { gt: new Date() } },
      },
      data: { status: "CANCELLED" },
    });
    if (r.count !== 1) throw new HttpError(409, "Cannot cancel this booking");
    const claims = await tx.seatClaim.findMany({ where: { bookingId } });
    await tx.seatClaim.deleteMany({ where: { bookingId } });
    const b = await tx.booking.findUnique({ where: { id: bookingId } });
    return { ...b, freed: claims.map((c) => c.seatId) };
  });
  emitSeats(booking.showId, booking.freed, "AVAILABLE");
  return booking;
}

async function releaseExpired() {
  const now = new Date();
  const freed = await db.$transaction(async (tx) => {
    await tx.booking.updateMany({
      where: { status: "PENDING", expiresAt: { lte: now } },
      data: { status: "EXPIRED" },
    });
    return tx.$queryRaw`
      DELETE FROM "SeatClaim"
      WHERE status = 'HELD' AND "expiresAt" <= ${now}
      RETURNING "showId", "seatId"`;
  });
  for (const c of freed) emitSeats(c.showId, [c.seatId], "AVAILABLE");
}

module.exports = { holdSeats, payBooking, cancelBooking, releaseExpired };
