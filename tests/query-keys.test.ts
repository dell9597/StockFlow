import { QueryClient } from "@tanstack/react-query";
import { expect, test } from "vitest";
import { queryKeys } from "@/lib/query-keys";
import { readFilters } from "@/features/products/types";
test("product invalidation covers every list and cart lookup and preserves unrelated reports", async () => {
  const client = new QueryClient();
  const lists = ["page=1", "page=2"].map((s) =>
    queryKeys.products.list(readFilters(new URLSearchParams(s))),
  );
  const lookup = queryKeys.products.byIds(["b", "a", "b"]);
  expect(lookup).toEqual(queryKeys.products.byIds(["a", "b"]));
  for (const key of [...lists, lookup, queryKeys.categories, queryKeys.dashboard(7)])
    client.setQueryData(key, []);
  await client.invalidateQueries({ queryKey: queryKeys.products.all });
  for (const key of [...lists, lookup]) expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  for (const key of [queryKeys.categories, queryKeys.dashboard(7)])
    expect(client.getQueryState(key)?.isInvalidated).toBe(false);
  client.clear();
});
