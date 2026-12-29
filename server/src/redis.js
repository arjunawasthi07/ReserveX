const { createClient } = require("redis");
const { RedisStore } = require("rate-limit-redis");

let client = null;
if (process.env.REDIS_URL && process.env.NODE_ENV !== "test") {
  client = createClient({ url: process.env.REDIS_URL });
  client.on("error", (e) => console.error("Redis:", e.message));
  client.connect().catch(console.error);
}

const limitStore = (prefix) =>
  client
    ? new RedisStore({
        prefix,
        sendCommand: (...args) => client.sendCommand(args),
      })
    : undefined;

module.exports = { client, limitStore };
