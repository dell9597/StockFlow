import { api, params, minor, HttpError, type Page } from "@/lib/api";
import {
  type Product,
  type ProductInput,
  type ProductRepository,
  type Category,
  ProductFieldError,
} from "./types";
export type ProductRow = Omit<Product, "price" | "cost" | "status" | "imageUrl"> & {
  price: string;
  cost: string;
  status: "ACTIVE" | "INACTIVE";
  imageUrl: string | null;
};
const dto = (p: ProductRow): Product => ({
  ...p,
  price: minor(p.price),
  cost: minor(p.cost),
  status: p.status === "ACTIVE" ? "Active" : "Inactive",
  imageUrl: p.imageUrl ?? "",
});
async function save(input: ProductInput, id?: string) {
  const { stock, ...fields } = input;
  try {
    return dto(
      await api<ProductRow>("products" + (id ? "/" + id : ""), {
        method: id ? "PATCH" : "POST",
        body: {
          ...fields,
          ...(id ? {} : { stock }),
          price: (input.price / 100).toFixed(2),
          cost: (input.cost / 100).toFixed(2),
          status: input.status.toUpperCase(),
          imageUrl: input.imageUrl || null,
        },
      }),
    );
  } catch (e) {
    if (e instanceof HttpError && e.status === 409 && e.code === "DUPLICATE")
      throw new ProductFieldError("sku", "SKU นี้ถูกใช้งานแล้ว");
    throw e;
  }
}
export const productApi: ProductRepository = {
  async list(f, signal) {
    const mapped: Record<string, string> = {
      "Low stock": "low",
      "In stock": "healthy",
      "Out of stock": "out",
    };
    const p = await api<Page<ProductRow>>(
      "products?" +
        params({
          search: f.q,
          categoryId: f.category,
          stockStatus: mapped[f.availability],
          sort: f.sort,
          direction: f.direction,
          page: f.page,
          pageSize: 10,
        }),
      { signal },
    );
    const pages = Math.max(1, Math.ceil(p.total / p.pageSize));
    return { rows: p.items.map(dto), total: p.total, page: Math.min(pages, p.page), pages };
  },
  async categories(signal) {
    const get = (page: number) =>
      api<Page<Category>>(
        "categories?" + params({ page, pageSize: 100, sort: "name", direction: "asc" }),
        { signal },
      );
    const head = await get(1);
    const rest = await Promise.all(
      Array.from({ length: Math.ceil(head.total / 100) - 1 }, (_, i) => get(i + 2)),
    );
    return [head, ...rest].flatMap((p) => p.items);
  },
  async byIds(ids, signal) {
    return Promise.all(
      ids.map(async (id) => {
        try {
          return dto(await api<ProductRow>("products/" + id, { signal }));
        } catch (e) {
          if (e instanceof HttpError && e.status === 404) return null;
          throw e;
        }
      }),
    ).then((rows) => rows.filter((p): p is Product => p !== null));
  },
  create: (input) => save(input),
  update: (id, input) => save(input, id),
  async remove(ids) {
    const results = await Promise.allSettled(
      ids.map((id) => api("products/" + id, { method: "DELETE" })),
    );
    const failed = results.filter((r) => r.status === "rejected");
    if (failed.length)
      throw new Error(
        "Deactivated " +
          (ids.length - failed.length) +
          " of " +
          ids.length +
          ". " +
          failed[0].reason.message,
      );
  },
};
