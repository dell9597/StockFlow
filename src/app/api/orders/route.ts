import { orders, createOrder } from "@/server/orders";
import { respond, query, body } from "@/server/http";
import { orderQuery, orderBody } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => orders(query(req, orderQuery)));
}
export function POST(req: Request) {
  return respond(req, async (actor) => createOrder(await body(req, orderBody), actor), 201);
}
