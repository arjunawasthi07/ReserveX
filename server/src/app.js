const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { limitStore } = require("./redis");
const app = express();

app.set("trust proxy", 1); // Render sits in front of the app
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // only failures count
  store: limitStore("auth:"),
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

app.use("/api/auth", authLimit, require("./auth").router);
app.use("/api", require("./shows"));
app.use("/api", require("./bookings"));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({ error: status === 500 ? "Server error" : err.message });
});
module.exports = app;
