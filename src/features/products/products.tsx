"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { queryKeys } from "@/lib/query-keys";
import { useCartStore } from "@/features/cart/cart-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { ProductForm } from "./product-form";
import { ProductTable } from "./product-table";
import { ProductFilters } from "./product-filters";
import { ProductDetail } from "./product-detail";
import type { ProductAction } from "./product-actions";
import { demoRepository } from "./mock-repository";
import { readFilters, type ProductInput, type ProductRepository } from "./types";

function updateUrl(values: Record<string, string>, reset = true) {
  const url = new URL(location.href);
  if (reset) url.searchParams.delete("page");
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url);
}
function Catalog({ repository }: { repository: ProductRepository }) {
  const params = useSearchParams();
  const filters = readFilters(new URLSearchParams(params));
  const cache = useQueryClient();
  const addProduct = useCartStore((state) => state.addProduct);
  const [action, setAction] = useState<ProductAction | null>(null);
  const [notice, setNotice] = useState("");
  const categories = useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => repository.categories(),
  });
  const list = useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: () => repository.list(filters),
  });
  const refresh = () => cache.invalidateQueries({ queryKey: queryKeys.products.all });
  const mutation = useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => {
      await fn();
    },
    onSuccess: async () => {
      await refresh();
      setAction(null);
      setNotice("บันทึกการเปลี่ยนแปลงแล้ว");
    },
  });
  const actualPage = list.data?.page;
  useEffect(() => {
    if (actualPage && actualPage !== filters.page) updateUrl({ page: String(actualPage) }, false);
  }, [actualPage, filters.page]);
  function open(next: ProductAction) {
    mutation.reset();
    setNotice("");
    setAction(next);
  }
  const cats = categories.data ?? [];
  async function save(input: ProductInput) {
    await mutation.mutateAsync(() =>
      action?.kind === "edit"
        ? repository.update(action.product.id, input)
        : repository.create(input),
    );
  }
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">ข้อมูลตัวอย่าง · บันทึกในแท็บนี้</p>
        <Button onClick={() => open({ kind: "add" })} disabled={!categories.isSuccess}>
          <Plus />
          Add product
        </Button>
      </div>
      {notice && (
        <p role="status" className="mb-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}
      <Card className="min-w-0 gap-0 overflow-hidden py-0">
        <ProductFilters
          filters={{ ...filters, q: params.get("q") ?? "" }}
          categories={cats}
          update={updateUrl}
        />
        {list.isError || categories.isError ? (
          <ErrorState
            onRetry={() => {
              void list.refetch();
              void categories.refetch();
            }}
          />
        ) : !list.data || !categories.data ? (
          <div role="status" aria-label="Loading products" className="p-4">
            <Skeleton className="h-32" />
          </div>
        ) : (
          <>
            {list.data.rows.length ? (
              <ProductTable
                key={JSON.stringify(filters)}
                rows={list.data.rows}
                categories={cats}
                filters={filters}
                sort={(key) =>
                  updateUrl({
                    sort: key,
                    direction: filters.sort === key && filters.direction === "asc" ? "desc" : "asc",
                  })
                }
                open={open}
              />
            ) : (
              <EmptyState title="ไม่พบสินค้า" description="ลองปรับตัวกรองหรือเพิ่มสินค้าใหม่" />
            )}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm">
              <span>
                {list.data.total} products · Page {list.data.page} of {list.data.pages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={list.data.page <= 1}
                  onClick={() => updateUrl({ page: String(filters.page - 1) }, false)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={list.data.page >= list.data.pages}
                  onClick={() => updateUrl({ page: String(filters.page + 1) }, false)}
                >
                  Next
                </Button>
              </div>
            </footer>
          </>
        )}
      </Card>
      <Dialog
        open={!!action}
        onOpenChange={(v) => {
          if (!v && !mutation.isPending) setAction(null);
        }}
      >
        {action && (
          <DialogContent className="max-h-[90dvh] overflow-y-auto bg-white">
            <DialogTitle>
              {action.kind === "add"
                ? "Add product"
                : action.kind === "edit"
                  ? "Edit product"
                  : action.kind === "detail"
                    ? "Product details"
                    : "Confirm deletion"}
            </DialogTitle>
            <DialogDescription>
              {action.kind === "delete"
                ? "รายการที่เลือกจะถูกลบจากข้อมูลตัวอย่างในแท็บนี้"
                : "Product catalog · Demo workspace"}
            </DialogDescription>
            {action.kind === "detail" ? (
              <>
                <ProductDetail product={action.product} categories={cats} />
                <Button
                  onClick={() => {
                    addProduct(action.product.id);
                    setAction(null);
                    setNotice("เพิ่มสินค้าในตะกร้าแล้ว");
                  }}
                >
                  Add to cart
                </Button>
                <Button onClick={() => open({ kind: "edit", product: action.product })}>
                  Edit product
                </Button>
              </>
            ) : action.kind === "delete" ? (
              <>
                <ul className="max-h-52 overflow-y-auto text-sm">
                  {action.products.map((p) => (
                    <li key={p.id}>
                      {p.name} · {p.sku}
                    </li>
                  ))}
                </ul>
                {mutation.isError && <p role="alert">{mutation.error.message}</p>}
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    disabled={mutation.isPending}
                    onClick={() => setAction(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={mutation.isPending}
                    onClick={() =>
                      mutation.mutate(() => repository.remove(action.products.map((p) => p.id)))
                    }
                  >
                    Confirm delete
                  </Button>
                </div>
              </>
            ) : (
              <ProductForm
                key={action.kind}
                product={action.kind === "edit" ? action.product : undefined}
                categories={cats}
                onSave={save}
              />
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
export function Products() {
  return <Catalog repository={demoRepository} />;
}
