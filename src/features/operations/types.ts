export interface OrderRow {
  id: string;
  number: string;
  customerName: string;
  createdAt: string;
  status: "PENDING" | "PROCESSING" | "PAID" | "CANCELLED";
  total: string;
  items: {
    id: string;
    name: string;
    sku: string;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
  }[];
}
export interface Movement {
  id: string;
  type: string;
  quantityDelta: number;
  note: string | null;
  createdAt: string;
  product: { name: string; sku: string };
}
export function baht(amount: string) {
  const [whole, cents] = amount.split(".");
  return "฿" + BigInt(whole).toLocaleString("en-GB") + "." + cents;
}
