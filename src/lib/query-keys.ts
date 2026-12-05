import type { Period } from "@/features/dashboard/types";
import type { Filters } from "@/features/products/types";
export const queryKeys = {
  dashboard: (period: Period) => ["dashboard", "report", period] as const,
  categories: ["categories", "list"] as const,
  products: {
    all: ["products"] as const,
    list: (filters: Filters) => ["products", "list", filters] as const,
    byIds: (ids: readonly string[]) => ["products", "byIds", [...new Set(ids)].sort()] as const,
  },
};
