import { products } from "@/server/catalog";
import { respond, query } from "@/server/http";
import { productQuery } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => products(query(req, productQuery)));
}
