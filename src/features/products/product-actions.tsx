import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import type { Product } from "./types";
export type ProductAction =
  | { kind: "detail" | "edit"; product: Product }
  | { kind: "delete"; products: Product[] }
  | { kind: "add" };
export function ProductActions({
  product,
  open,
}: {
  product: Product;
  open: (a: ProductAction) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" aria-label={"Actions for " + product.sku}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => open({ kind: "detail", product })}>
          View details
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open({ kind: "edit", product })}>
          Edit product
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => open({ kind: "delete", products: [product] })}>
          Deactivate product
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
