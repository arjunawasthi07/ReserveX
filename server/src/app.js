const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/api/auth", require("./auth").router);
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
