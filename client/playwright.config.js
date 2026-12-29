import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:5174" },
  webServer: [
    {
      command: "node tests/e2e-setup.js && node src/server.js",
      cwd: "../server",
      url: "http://localhost:4100/api/shows",
      env: {
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/seats_e2e",
        JWT_SECRET: "e2e-secret",
        CLIENT_URL: "http://localhost:5174",
        PORT: "4100",
      },
    },
    {
      command: "npm run dev -- --port 5174 --strictPort",
      url: "http://localhost:5174",
      env: { VITE_API_URL: "http://localhost:4100" },
    },
  ],
});
