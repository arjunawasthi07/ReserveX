require("dotenv").config({ path: ".env.test" });
if (!process.env.DATABASE_URL?.includes("test"))
  throw new Error("Refusing to run tests on a non-test database");
