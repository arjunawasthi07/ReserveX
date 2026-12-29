const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const db = require("./db");
const { requireAuth } = require("./auth");
const svc = require("./bookingService");
const { limitStore } = require("./redis");

const holdLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => String(req.user.id),
  store: limitStore("hold:"),
  message: { error: "Too many requests. Wait a minute." },
});

router.post("/bookings", requireAuth, holdLimit, async (req, res) => {
  const { showId, seatIds } = req.body ?? {};
  res.status(201).json(await svc.holdSeats(req.user.id, showId, seatIds));
});
router.post("/bookings/:id/pay", requireAuth, async (req, res) => {
  res.json(await svc.payBooking(req.user.id, Number(req.params.id) || 0));
});
router.post("/bookings/:id/cancel", requireAuth, async (req, res) => {
  res.json(await svc.cancelBooking(req.user.id, Number(req.params.id) || 0));
});
router.get("/bookings/mine", requireAuth, async (req, res) => {
  res.json(
    await db.booking.findMany({
      where: { userId: req.user.id },
      include: { show: true, seats: { include: { seat: true } } },
      orderBy: { createdAt: "desc" },
    }),
  );
});
module.exports = router;
