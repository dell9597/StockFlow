import { type Product, type Category, formatPrice, stockStatus } from "./types";
export function ProductDetail({
  product: p,
  categories,
}: {
  product: Product;
  categories: Category[];
}) {
  const fields = [
    ["ID", p.id],
    ["SKU", p.sku],
    ["Product name", p.name],
    ["Category", categories.find((c) => c.id === p.categoryId)?.name ?? p.categoryId],
    ["Price", formatPrice(p.price)],
    ["Cost", formatPrice(p.cost)],
    ["Stock", p.stock],
    ["Minimum stock", p.minStock],
    ["Stock level", stockStatus(p)],
    ["Status", p.status],
    ["Created", new Date(p.createdAt).toLocaleString()],
    ["Updated", new Date(p.updatedAt).toLocaleString()],
    ["Description", p.description || "—"],
  ];
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words font-medium">{value}</dd>
        </div>
      ))}
      <div>
        <dt className="text-muted-foreground">Image URL</dt>
        <dd>
          {p.imageUrl ? (
            <a
              href={p.imageUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-primary underline"
            >
              {p.imageUrl}
            </a>
          ) : (
            "—"
          )}
        </dd>
      </div>
    </dl>
  );
}
