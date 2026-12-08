import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:34128";

if (!process.env.DATABASE_URL || !new URL(process.env.DATABASE_URL).pathname.endsWith("_api_test"))
  throw Error("Use a dedicated seeded _api_test database for browser tests");
export default defineConfig({
  workers: 1,
  timeout: 120000,
  expect: { timeout: 12000 },
  testDir: "./tests/e2e",
  use: { baseURL, trace: "off", serviceWorkers: "block" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next dev --webpack -H 127.0.0.1 -p 34128",
    url: baseURL,
    env: { STOCKFLOW_E2E: "1" },
  },
});
