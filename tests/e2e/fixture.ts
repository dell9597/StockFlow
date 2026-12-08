import { test as base, expect } from "@playwright/test";
import { authorizeBrowser } from "../../scripts/browser-access";
export const test = base.extend({
  page: async ({ page, baseURL }, provide) => {
    await authorizeBrowser(page.context(), baseURL!);
    await provide(page);
  },
});
export { expect };
