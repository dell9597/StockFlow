import { demoCategories, demoProducts } from "./mock-data";
import {
  productSchema,
  ProductFieldError,
  stockStatus,
  type ProductRepository,
  type Product,
  type ProductInput,
} from "./types";

const storageKey = "stockflow.demo.products.v1";
const pageSize = 10;
export function createDemoRepository(
  storage: () => Pick<Storage, "getItem" | "setItem">,
): ProductRepository {
  function read(): Product[] {
    const saved = storage().getItem(storageKey);
    return saved === null ? [...demoProducts] : JSON.parse(saved);
  }
  function write(rows: Product[]) {
    storage().setItem(storageKey, JSON.stringify(rows));
  }
  function validate(input: ProductInput, rows: Product[], id?: string) {
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new ProductFieldError(issue.path[0] as keyof ProductInput, issue.message);
    }
    const value = parsed.data;
    if (!demoCategories.some((c) => c.id === value.categoryId))
      throw new ProductFieldError("categoryId", "เลือกหมวดหมู่ที่มีอยู่");
    if (rows.some((p) => p.id !== id && p.sku === value.sku))
      throw new ProductFieldError("sku", "SKU นี้ถูกใช้แล้ว");
    return value;
  }
  return {
    async byIds(ids) {
      const selected = new Set(ids);
      return read().filter((p) => selected.has(p.id));
    },
    async categories() {
      return demoCategories;
    },
    async list(f) {
      const q = f.q.toLowerCase();
      const rows = read().filter(
        (p) =>
          (!f.category || p.categoryId === f.category) &&
          (!f.availability || stockStatus(p) === f.availability) &&
          (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)),
      );
      rows.sort((a, b) => {
        const x = a[f.sort],
          y = b[f.sort];
        const comparison =
          typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y));
        return (f.direction === "asc" ? comparison : -comparison) || a.id.localeCompare(b.id);
      });
      const pages = Math.max(1, Math.ceil(rows.length / pageSize));
      const page = Math.min(pages, f.page);
      return {
        rows: rows.slice((page - 1) * pageSize, page * pageSize),
        total: rows.length,
        page,
        pages,
      };
    },
    async create(input) {
      const rows = read();
      const now = new Date().toISOString();
      const product = {
        ...validate(input, rows),
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      write([...rows, product]);
      return product;
    },
    async update(id, input) {
      const rows = read();
      const index = rows.findIndex((p) => p.id === id);
      if (index < 0) throw new Error("ไม่พบสินค้า");
      const product = {
        ...rows[index],
        ...validate(input, rows, id),
        updatedAt: new Date().toISOString(),
      };
      rows[index] = product;
      write(rows);
      return product;
    },
    async remove(ids) {
      const rows = read();
      const selected = new Set(ids);
      if (ids.some((id) => !rows.some((p) => p.id === id)))
        throw new Error("รายการสินค้าเปลี่ยนไป กรุณาตรวจสอบอีกครั้ง");
      write(rows.filter((p) => !selected.has(p.id)));
    },
  };
}
export const demoRepository = createDemoRepository(() => window.sessionStorage);
