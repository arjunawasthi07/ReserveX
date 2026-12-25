const { Server } = require("socket.io");
let io;
function initRealtime(server) {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
  io.on("connection", (socket) => {
    socket.on("show:join", (id) => socket.join(`show:${Number(id)}`));
    socket.on("show:leave", (id) => socket.leave(`show:${Number(id)}`));
  });
}
function emitSeats(showId, seatIds, status) {
  io?.to(`show:${showId}`).emit("seats:update", { seatIds, status });
}
module.exports = { initRealtime, emitSeats };
