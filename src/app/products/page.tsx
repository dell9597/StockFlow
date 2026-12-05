import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Products } from "@/features/products/products";
export default function ProductsPage() {
  return (
    <>
      <PageHeader title="Products" description="จัดการรายการสินค้า ราคา และระดับสต็อก" />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Products />
      </Suspense>
    </>
  );
}
