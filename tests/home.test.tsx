// @vitest-environment happy-dom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ModuleDirectory } from "../src/components/layout/module-directory";
afterEach(cleanup);
test("dashboard offers navigation and filters its module directory", () => {
  render(<ModuleDirectory />);
  expect(screen.getByRole("heading").textContent).toBe("Workspace modules");
  expect(screen.getByRole("link", { name: "Products" }).getAttribute("href")).toBe("/products");
  fireEvent.change(screen.getByRole("textbox", { name: "Search modules" }), {
    target: { value: "unmatched" },
  });
  expect(screen.getByText("ไม่พบโมดูล")).toBeTruthy();
});
