import { z } from "zod";
export const productSchema = z.object({
  sku: z.string().trim().min(1, "กรอก SKU").toUpperCase(),
  name: z.string().trim().min(1, "กรอกชื่อสินค้า"),
  description: z.string().trim(),
  categoryId: z.string().min(1, "เลือกหมวดหมู่"),
  price: z.number().int().nonnegative(),
  cost: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  minStock: z.number().int().nonnegative(),
  imageUrl: z.union([z.literal(""), z.url({ protocol: /^https?$/ })]),
  status: z.enum(["Active", "Inactive"]),
});
export type ProductInput = z.infer<typeof productSchema>;
export type Product = ProductInput & { id: string; createdAt: string; updatedAt: string };
export interface Category {
  id: string;
  name: string;
}
export const sortKeys = ["name", "price", "stock", "createdAt"] as const;
export const stockStates = ["In stock", "Low stock", "Out of stock"] as const;
export function stockStatus(p: Pick<Product, "stock" | "minStock">) {
  return p.stock === 0 ? "Out of stock" : p.stock <= p.minStock ? "Low stock" : "In stock";
}
export function readFilters(params: URLSearchParams) {
  const page = Number(params.get("page"));
  return {
    q: params.get("q")?.trim() ?? "",
    category: params.get("category") ?? "",
    availability: stockStates.find((s) => s === params.get("availability")) ?? "",
    sort: sortKeys.find((k) => k === params.get("sort")) ?? "createdAt",
    direction: params.get("direction") === "asc" ? "asc" : "desc",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
export type Filters = ReturnType<typeof readFilters>;
export interface ProductPage {
  rows: Product[];
  total: number;
  page: number;
  pages: number;
}
export interface ProductRepository {
  byIds(ids: readonly string[], signal?: AbortSignal): Promise<Product[]>;
  list(filters: Filters, signal?: AbortSignal): Promise<ProductPage>;
  categories(signal?: AbortSignal): Promise<Category[]>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, input: ProductInput): Promise<Product>;
  remove(ids: string[]): Promise<void>;
}
export class ProductFieldError extends Error {
  constructor(
    readonly field: keyof ProductInput,
    message: string,
  ) {
    super(message);
  }
}
export const formatPrice = (minor: number) =>
  new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }).format(minor / 100);
