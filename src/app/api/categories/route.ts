import { categories, createCategory } from "@/server/catalog";
import { respond, query, body } from "@/server/http";
import { categoryQuery, categoryBody } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => categories(query(req, categoryQuery)));
}
export function POST(req: Request) {
  return respond(req, async () => createCategory((await body(req, categoryBody)).name), 201);
}
