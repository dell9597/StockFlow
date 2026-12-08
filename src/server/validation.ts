import { z } from "zod";

export const id = z.uuid().transform((v) => v.toLowerCase());
const name = z.string().trim().min(1).max(200);
const uint = z.int().min(0).max(2147483647);
const amount = z.string().regex(/^(0|[1-9]\d{0,11})(\.\d{1,2})?$/);
const status = z.enum(["ACTIVE", "INACTIVE"]);
const orderStatus = z.enum(["PENDING", "PROCESSING", "PAID", "CANCELLED"]);
const paging = {
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().max(200).default(""),
  direction: z.enum(["asc", "desc"]).default("desc"),
};
export type Page = { page: number; pageSize: number };
export function windowOf(p: Page) {
  return { skip: (p.page - 1) * p.pageSize, take: p.pageSize };
}
export const categoryQuery = z.strictObject({
  ...paging,
  sort: z.enum(["name", "createdAt"]).default("name"),
});
export const productQuery = z.strictObject({
  ...paging,
  sort: z.enum(["name", "price", "stock", "createdAt"]).default("createdAt"),
  categoryId: id.optional(),
  status: status.optional(),
  stockStatus: z.enum(["out", "low", "healthy"]).optional(),
});
export const orderQuery = z.strictObject({
  ...paging,
  sort: z.enum(["number", "customerName", "createdAt", "status"]).default("createdAt"),
  status: orderStatus.optional(),
});
export const movementQuery = z.strictObject({
  ...paging,
  sort: z.enum(["createdAt", "quantityDelta"]).default("createdAt"),
  productId: id.optional(),
  type: z.enum(["RECEIPT", "ADJUSTMENT", "SALE", "CANCELLATION"]).optional(),
});
export const categoryBody = z.strictObject({ name });
const productFields = {
  name,
  sku: z.string().trim().min(1).max(100).toUpperCase(),
  description: z.string().trim().max(5000),
  price: amount,
  cost: amount,
  categoryId: id,
  minStock: uint,
  imageUrl: z.httpUrl().max(2048).nullable(),
  status,
};
export const productBody = z.strictObject({
  ...productFields,
  description: productFields.description.default(""),
  minStock: uint.default(0),
  status: status.default("ACTIVE"),
  imageUrl: productFields.imageUrl.optional(),
  stock: uint.default(0),
});
export const productPatch = z
  .strictObject(productFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Provide a field to update");
export const orderBody = z.strictObject({
  customerName: name,
  items: z
    .array(z.strictObject({ productId: id, quantity: uint.positive() }))
    .min(1)
    .max(100)
    .refine(
      (items) => new Set(items.map((i) => i.productId)).size === items.length,
      "Duplicate product",
    ),
});
export const orderPatch = z.strictObject({ status: orderStatus });
export const adjustmentBody = z
  .strictObject({
    productId: id,
    quantityDelta: z
      .int()
      .min(-2147483647)
      .max(2147483647)
      .refine((v) => v !== 0),
    note: z.string().trim().min(1).max(1000),
    type: z.enum(["RECEIPT", "ADJUSTMENT"]).default("ADJUSTMENT"),
  })
  .refine((v) => v.type !== "RECEIPT" || v.quantityDelta > 0, "Receipts must be positive");
export const dashboardQuery = z.strictObject({
  days: z.enum(["7", "30", "90"]).default("30"),
  endDate: z.iso.date().optional(),
});
