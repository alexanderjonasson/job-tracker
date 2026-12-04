import { defineConfig, devices } from "@playwright/test";

// The tests run against an app that is already up: `npm run dev` locally,
// and the Docker Compose stack in CI. Every test signs up its own user, so
// they never see each other's data or yours.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  expect: { timeout: 10_000 },
  use: {
    actionTimeout: 10_000,
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
