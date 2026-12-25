require("dotenv").config();
const http = require("http");
const app = require("./app");
const { initRealtime } = require("./realtime");
const { releaseExpired } = require("./bookingService");

const server = http.createServer(app);
initRealtime(server);
setInterval(() => releaseExpired().catch(console.error), 10000);
server.listen(process.env.PORT || 4000, () => console.log("API running"));
