const router = require("express").Router();
const db = require("./db");
const { requireAuth } = require("./auth");
const svc = require("./bookingService");

router.post("/bookings", requireAuth, async (req, res) => {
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
