import Link from "next/link";
import { ChevronRight } from "lucide-react";
export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
      <Link href="/" className="text-muted-foreground hover:underline">
        Workspace
      </Link>
      <ChevronRight aria-hidden size={14} />
      <span aria-current="page" className="font-medium">
        {current}
      </span>
    </nav>
  );
}
