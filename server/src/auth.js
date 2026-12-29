const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");
const { HttpError } = require("./errors");

const sign = (u) =>
  jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

router.post("/register", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.includes("@") ||
    password.length < 8
  )
    throw new HttpError(400, "Valid email and 8+ character password required");
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await db.user.create({
      data: { email: email.toLowerCase(), passwordHash },
    });
    res.status(201).json({ token: sign(user), role: user.role });
  } catch (e) {
    if (e.code === "P2002")
      throw new HttpError(409, "Email already registered");
    throw e;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await db.user.findUnique({
    where: { email: String(email).toLowerCase() },
  });
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash)))
    throw new HttpError(401, "Wrong email or password");
  res.json({ token: sign(user), role: user.role });
});

function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new HttpError(401, "Please log in"));
  }
}

function requireAdmin(req, res, next) {
  next(
    req.user.role === "ADMIN" ? undefined : new HttpError(403, "Admins only"),
  );
}

module.exports = { router, requireAuth, requireAdmin, sign };
