import { test, expect } from "./fixture";
import { join } from "node:path";

test("workspace navigation and directory work at this viewport", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page).toHaveTitle(/StockFlow/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dashboard");
  await expect(page.locator("nextjs-portal [data-nextjs-dialog-overlay]")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Key performance indicators" })).toBeVisible();
  const screenshots = process.env.STOCKFLOW_QA_DIR;
  if (screenshots)
    await page.screenshot({
      path: join(screenshots, info.project.name + ".png"),
      caret: "initial",
    });
  await page.locator("summary").click();
  await page.getByRole("combobox", { name: "Module group" }).selectOption("Catalog");
  await expect(page.getByRole("table", { name: "Workspace modules" }).getByRole("row")).toHaveCount(
    3,
  );
  await page.getByLabel("Search modules").fill("missing");
  await expect(page.getByText("ไม่พบโมดูล")).toBeVisible();
  const small = (page.viewportSize()?.width ?? 0) < 1024;
  for (const name of ["Products", "Categories", "Orders", "Inventory", "Settings", "Dashboard"]) {
    if (small) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await nav.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(
      page.getByRole("navigation", { name: "Breadcrumb" }).locator('[aria-current="page"]'),
    ).toHaveText(name);
    await expect(page).toHaveURL(
      new RegExp(name === "Dashboard" ? "/$" : "/" + name.toLowerCase() + "$"),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  if (small) {
    const trigger = page.getByRole("button", { name: "Open navigation" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await page.getByRole("button", { name: "Workspace menu" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "System status" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("System status");
  expect(errors).toEqual([]);
});
