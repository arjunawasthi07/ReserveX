const { PrismaClient } = require("@prisma/client");
module.exports = new PrismaClient({
  transactionOptions: { maxWait: 10000, timeout: 10000 },
});
