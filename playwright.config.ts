import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:34128";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 34128",
    url: baseURL,
  },
});
