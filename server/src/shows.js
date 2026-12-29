const router = require("express").Router();
const db = require("./db");
const { requireAuth, requireAdmin } = require("./auth");
const { HttpError } = require("./errors");
const admin = [requireAuth, requireAdmin];

router.get("/layouts", admin, async (req, res) => {
  res.json(await db.layout.findMany());
});

router.post("/layouts", admin, async (req, res) => {
  const { name, rows, seatsPerRow } = req.body ?? {};
  const ok = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  if (!name || !ok(rows, 26) || !ok(seatsPerRow, 30))
    throw new HttpError(400, "name, rows (1-26), seatsPerRow (1-30) required");
  const seats = [];
  for (let r = 0; r < rows; r++)
    for (let n = 1; n <= seatsPerRow; n++)
      seats.push({ row: String.fromCharCode(65 + r), number: n });
  res
    .status(201)
    .json(
      await db.layout.create({
        data: { name, seats: { createMany: { data: seats } } },
      }),
    );
});

router.post("/shows", admin, async (req, res) => {
  const { title, startsAt, priceInPaise, layoutId } = req.body ?? {};
  if (
    !title ||
    !(new Date(startsAt) > new Date()) ||
    !Number.isInteger(priceInPaise) ||
    priceInPaise <= 0 ||
    !Number.isInteger(layoutId)
  )
    throw new HttpError(
      400,
      "title, future startsAt, priceInPaise, layoutId required",
    );
  res.status(201).json(
    await db.show.create({
      data: { title, startsAt: new Date(startsAt), priceInPaise, layoutId },
    }),
  );
});

router.get("/shows", async (req, res) => {
  res.json(
    await db.show.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: "asc" },
    }),
  );
});

router.get("/shows/:id/seats", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647)
    throw new HttpError(400, "Bad show id");
  const show = await db.show.findUnique({ where: { id } });
  if (!show) throw new HttpError(404, "Show not found");
  const [seats, claims] = await Promise.all([
    db.seat.findMany({
      where: { layoutId: show.layoutId },
      orderBy: [{ row: "asc" }, { number: "asc" }],
    }),
    db.seatClaim.findMany({ where: { showId: id } }),
  ]);
  const status = new Map();
  for (const c of claims)
    if (c.status === "BOOKED" || c.expiresAt > new Date())
      status.set(c.seatId, c.status);
  res.json({
    show,
    seats: seats.map((s) => ({
      id: s.id,
      row: s.row,
      number: s.number,
      status: status.get(s.id) ?? "AVAILABLE",
    })),
  });
});

module.exports = router;
