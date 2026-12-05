import { expect, test } from "@playwright/test";
test("a shared cart survives navigation and refresh, then uses the edited catalog price", async ({
  page,
}) => {
  await page.goto("/products?q=SF-1001");
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Desk organizer", exact: true }).click();
    await dialog.getByRole("button", { name: "Add to cart" }).click();
  }
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Workspace" })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button", { name: "Cart (1)", exact: true }).click();
  await expect(dialog.getByText("฿1,780.00")).toBeVisible();
  await dialog.getByLabel("Increase quantity").click();
  await expect(dialog.getByText("฿2,670.00")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Cart (1)", exact: true }).click();
  await expect(dialog.getByText("฿2,670.00")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/products?q=SF-1001");
  await page.getByRole("button", { name: "Desk organizer", exact: true }).click();
  await dialog.getByRole("button", { name: "Edit product" }).click();
  await dialog.getByLabel("Price (THB)", { exact: true }).fill("100");
  await dialog.getByRole("button", { name: "Save product" }).click();
  await page.getByRole("button", { name: "Cart (1)", exact: true }).click();
  await expect(dialog.getByText("฿300.00")).toBeVisible();
  await dialog.getByRole("button", { name: "Clear cart" }).click();
  await expect(dialog.getByText("ยังไม่มีสินค้าในตะกร้า")).toBeVisible();
});
