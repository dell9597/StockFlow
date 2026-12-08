import { Suspense } from "react";
import { Orders } from "@/features/operations/orders";
import { Categories } from "@/features/operations/categories";
import { Inventory } from "@/features/operations/inventory";
import { notFound } from "next/navigation";
import { modules } from "@/lib/modules";
import { EmptyState } from "@/components/states/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
export const dynamicParams = false;
export function generateStaticParams() {
  return modules
    .filter((item) => item.href !== "/products")
    .map((item) => ({ module: item.href.slice(1) }));
}
export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const slug = (await params).module;
  const item = modules.find((entry) => entry.href.slice(1) === slug);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.name} description={item.description} />
      <Suspense fallback={<p role="status">กำลังโหลด…</p>}>
        {slug === "orders" ? (
          <Orders />
        ) : slug === "inventory" ? (
          <Inventory />
        ) : slug === "categories" ? (
          <Categories />
        ) : (
          <Card>
            <EmptyState
              title="พื้นที่นี้อยู่ระหว่างเตรียมใช้งาน"
              description={`หน้า ${item.name} พร้อมสำหรับทดสอบการนำทางในพื้นที่ทำงาน`}
            />
          </Card>
        )}
      </Suspense>
    </>
  );
}
