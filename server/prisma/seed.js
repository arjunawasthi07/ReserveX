require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../src/db");

async function main() {
  if (!process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_PASSWORD");
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await db.user.upsert({
    where: { email: "admin@example.com" },
    update: { role: "ADMIN", passwordHash },
    create: { email: "admin@example.com", passwordHash, role: "ADMIN" },
  });
  console.log("Admin is ready");
}
main().finally(() => db.$disconnect());
