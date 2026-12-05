import { expect, test } from "@playwright/test";

test("the status page fits the viewport and opens the live health endpoint", async ({ page }) => {
  const home = await page.goto("/status");
  expect(home?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );

  const responsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/health" &&
      response.request().isNavigationRequest(),
  );
  await page.getByRole("link", { name: "ตรวจสอบ API" }).click();
  const health = await responsePromise;
  expect(health.status()).toBe(200);
  expect(health.headers()["cache-control"]).toBe("no-store");
  expect(await health.json()).toEqual({ service: "stockflow", status: "ok" });
});
