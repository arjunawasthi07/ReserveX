const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");
const { client } = require("./redis");
let io;

function initRealtime(server) {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
  if (client) {
    const sub = client.duplicate();
    sub.on("error", (e) => console.error("Redis:", e.message));
    sub.connect().catch(console.error);
    io.adapter(createAdapter(client, sub));
  }
  io.on("connection", (socket) => {
    socket.on("show:join", (id) => socket.join(`show:${Number(id)}`));
    socket.on("show:leave", (id) => socket.leave(`show:${Number(id)}`));
  });
}

function emitSeats(showId, seatIds, status) {
  io?.to(`show:${showId}`).emit("seats:update", { seatIds, status });
}

module.exports = { initRealtime, emitSeats };
