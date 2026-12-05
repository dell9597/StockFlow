import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Search } from "lucide-react";
import { stockStates, type Category, type Filters } from "./types";
export function ProductFilters({
  filters,
  categories,
  update,
}: {
  filters: Filters;
  categories: Category[];
  update: (values: Record<string, string>) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 border-b p-4">
      <div className="relative min-w-44 flex-1">
        <Search aria-hidden size={16} className="absolute left-3 top-2.5 text-muted-foreground" />
        <Input
          className="pl-9"
          aria-label="Search products"
          placeholder="Search name or SKU"
          value={filters.q}
          onChange={(e) => update({ q: e.target.value })}
        />
      </div>
      <NativeSelect
        aria-label="Category filter"
        value={filters.category}
        onChange={(e) => update({ category: e.target.value })}
      >
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label="Stock filter"
        value={filters.availability}
        onChange={(e) => update({ availability: e.target.value })}
      >
        <option value="">All stock levels</option>
        {stockStates.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </NativeSelect>
    </div>
  );
}
