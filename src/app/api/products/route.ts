import { products, createProduct } from "@/server/catalog";
import { respond, query, body } from "@/server/http";
import { productQuery, productBody } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => products(query(req, productQuery)));
}
export function POST(req: Request) {
  return respond(req, async (actor) => createProduct(await body(req, productBody), actor), 201);
}
