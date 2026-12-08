import { chromium } from "@playwright/test";
import { authorizeBrowser } from "./browser-access.ts";
const origin = process.argv[2] ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: false });
try {
  const context = await browser.newContext({ serviceWorkers: "block" });
  await authorizeBrowser(context, origin);
  const page = await context.newPage();
  await page.goto(origin);
  await page.waitForEvent("close", { timeout: 0 });
} finally {
  await browser.close();
}
