import { test, expect } from "@playwright/test";
import { join } from "node:path";
test("sales periods update the dashboard and survive reload", async ({ page }, info) => {
  await page.goto("/?range=7");
  const range = page.getByRole("combobox", { name: "Sales period" });
  await expect(range).toHaveValue("7");
  const kpis = page.getByRole("region", { name: "Key performance indicators" });
  await expect(kpis).toBeVisible();
  const initial = await kpis.innerText();
  await range.selectOption("90");
  await expect(page).toHaveURL(/range=90/);
  await expect(kpis).not.toHaveText(initial);
  await page.reload();
  await expect(range).toHaveValue("90");
  await expect(page.locator(".recharts-area-curve")).toBeVisible();
  await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
  await expect(
    page.getByRole("table", { name: "Recent orders" }).getByRole("columnheader"),
  ).toHaveCount(5);
  for (const heading of ["Top selling products", "Low stock alerts"])
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (process.env.STOCKFLOW_QA_DIR)
    await page.screenshot({
      path: join(process.env.STOCKFLOW_QA_DIR, "dashboard-" + info.project.name + ".png"),
      fullPage: true,
    });
});
