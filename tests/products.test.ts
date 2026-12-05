import { expect, test } from "vitest";
import { createDemoRepository } from "@/features/products/mock-repository";
import { demoProducts } from "@/features/products/mock-data";
import { readFilters } from "@/features/products/types";
function setup() {
  const data = new Map<string, string>();
  return createDemoRepository(() => ({
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  }));
}
const filter = (s = "") => readFilters(new URLSearchParams(s));
test("repository validates category, unique normalized SKU and numeric fields on write", async () => {
  const repo = setup();
  const p = demoProducts[0];
  for (const patch of [
    { sku: " sf-1001 " },
    { name: " " },
    { price: -1 },
    { stock: 1.5 },
    { stock: -1 },
    { categoryId: "missing" },
  ])
    await expect(repo.create({ ...p, sku: "NEW", ...patch })).rejects.toThrow();
  const added = await repo.create({ ...p, sku: " new " });
  expect(added.sku).toBe("NEW");
  const edited = await repo.update(added.id, { ...added, name: "Changed" });
  expect(edited.createdAt).toBe(added.createdAt);
  await expect(repo.update(added.id, { ...added, sku: p.sku })).rejects.toThrow();
  await expect(repo.remove([added.id, "missing"])).rejects.toThrow();
  expect((await repo.list(filter("q=changed"))).total).toBe(1);
  await repo.remove([added.id]);
  expect((await repo.list(filter("q=changed"))).total).toBe(0);
});
test("filter, stable sort and pagination compose", async () => {
  const repo = setup();
  const full = (await repo.list(filter())).total;
  expect(full).toBeGreaterThan(10);
  expect((await repo.list(filter("page=9999"))).page).toBe(2);
  const result = await repo.list(
    filter("category=travel&availability=Low+stock&sort=stock&direction=asc"),
  );
  expect(result.rows.map((p) => p.stock)).toEqual([2, 4]);
  for (const key of ["name", "price", "stock", "createdAt"] as const) {
    const result = await repo.list(filter("sort=" + key + "&direction=asc"));
    const values = result.rows.map((p) => p[key]);
    expect(values).toEqual(
      [...values].sort((a, b) =>
        typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b)),
      ),
    );
  }
});
