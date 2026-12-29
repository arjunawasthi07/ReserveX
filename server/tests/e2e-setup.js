const { execSync } = require("child_process");

if (!process.env.DATABASE_URL?.includes("e2e"))
  throw new Error("Refusing to run on a non-e2e database");

execSync("npx prisma migrate deploy", { stdio: "inherit" });
const db = require("../src/db");

async function main() {
  await db.$executeRawUnsafe(
    'TRUNCATE "SeatClaim","BookingSeat","Booking","Show","Seat","Layout","User" RESTART IDENTITY CASCADE',
  );
  const layout = await db.layout.create({
    data: {
      name: "E2E",
      seats: {
        create: [
          { row: "A", number: 1 },
          { row: "A", number: 2 },
        ],
      },
    },
  });
  await db.show.create({
    data: {
      title: "E2E Show",
      priceInPaise: 20000,
      layoutId: layout.id,
      startsAt: new Date(Date.now() + 30 * 864e5),
    },
  });
}
main().finally(() => db.$disconnect());
