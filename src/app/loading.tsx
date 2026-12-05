import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">กำลังโหลด</span>
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
