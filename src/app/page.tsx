import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ModuleDirectory } from "@/components/layout/module-directory";
import { Dashboard, DashboardLoading } from "@/features/dashboard/dashboard";
export default function Home() {
  return (
    <>
      <PageHeader title="Dashboard" description="ภาพรวมยอดขาย คำสั่งซื้อ และสถานะสินค้าในคลัง" />
      <Suspense fallback={<DashboardLoading />}>
        <Dashboard />
      </Suspense>
      <details className="mt-6">
        <summary className="mb-3 w-fit cursor-pointer text-sm font-medium text-primary">
          Workspace modules
        </summary>
        <ModuleDirectory />
      </details>
    </>
  );
}
