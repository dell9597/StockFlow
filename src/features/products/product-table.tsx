import { useState } from "react";
import { tableFeatures, createColumnHelper, useTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductActions, type ProductAction } from "./product-actions";
import { formatPrice, stockStatus, type Product, type Category, type Filters } from "./types";
const features = tableFeatures({});
const helper = createColumnHelper<typeof features, Product>();
const columns = helper.columns([
  helper.accessor("name", { header: "Product" }),
  helper.accessor("categoryId", { header: "Category" }),
  helper.accessor("price", { header: "Price" }),
  helper.accessor("stock", { header: "Stock" }),
  helper.accessor("createdAt", { header: "Created date" }),
]);
type SortKey = Filters["sort"];
export function ProductTable({
  rows,
  categories,
  filters,
  sort,
  open,
}: {
  rows: Product[];
  categories: Category[];
  filters: Filters;
  sort: (key: SortKey) => void;
  open: (action: ProductAction) => void;
}) {
  const table = useTable({ features, columns, data: rows, getRowId: (p) => p.id });
  const [selected, setSelected] = useState<string[]>([]);
  const chosen = rows.filter((p) => selected.includes(p.id));
  return (
    <>
      {chosen.length > 0 && (
        <div className="flex items-center justify-between border-b bg-accent px-4 py-2 text-sm">
          <span>{chosen.length} selected</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => open({ kind: "delete", products: chosen })}
          >
            <Trash2 />
            Deactivate selected
          </Button>
        </div>
      )}
      <Table aria-label="Products">
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              <TableHead className="pl-4">
                <input
                  type="checkbox"
                  aria-label="Select current page"
                  checked={!!rows.length && chosen.length === rows.length}
                  ref={(el) => {
                    if (el) el.indeterminate = chosen.length > 0 && chosen.length < rows.length;
                  }}
                  onChange={(e) => setSelected(e.target.checked ? rows.map((p) => p.id) : [])}
                />
              </TableHead>
              {group.headers.map((header) => {
                const id = header.column.id;
                const active = id === filters.sort;
                const Icon = active
                  ? filters.direction === "asc"
                    ? ArrowUp
                    : ArrowDown
                  : ArrowUpDown;
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      active
                        ? filters.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {id === "categoryId" ? (
                      "Category"
                    ) : (
                      <button
                        className="inline-flex items-center gap-1"
                        onClick={() => sort(id as SortKey)}
                      >
                        <table.FlexRender header={header} />
                        <Icon size={13} />
                      </button>
                    )}
                  </TableHead>
                );
              })}
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => {
            const p = row.original;
            return (
              <TableRow key={p.id}>
                <TableCell className="pl-4">
                  <input
                    type="checkbox"
                    aria-label={"Select " + p.sku}
                    checked={selected.includes(p.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, p.id]
                          : selected.filter((id) => id !== p.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  <button
                    className="block max-w-72 truncate font-semibold text-primary hover:underline"
                    onClick={() => open({ kind: "detail", product: p })}
                  >
                    {p.name}
                  </button>
                  <span className="text-xs text-muted-foreground">
                    {p.sku} · {p.status}
                  </span>
                </TableCell>
                <TableCell>{categories.find((c) => c.id === p.categoryId)?.name}</TableCell>
                <TableCell>{formatPrice(p.price)}</TableCell>
                <TableCell>
                  <span className="mr-2 font-medium">{p.stock}</span>
                  <Badge
                    className={
                      p.stock === 0
                        ? "bg-red-50 text-red-800"
                        : p.stock <= p.minStock
                          ? "bg-amber-50 text-amber-800"
                          : "bg-emerald-50 text-emerald-800"
                    }
                  >
                    {stockStatus(p)}
                  </Badge>
                </TableCell>
                <TableCell>{p.createdAt.slice(0, 10)}</TableCell>
                <TableCell>
                  <ProductActions product={p} open={open} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
}
