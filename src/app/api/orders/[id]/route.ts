import { order, changeOrder } from "@/server/orders";
import { respond, routeId, body } from "@/server/http";
import { orderPatch } from "@/server/validation";
export function GET(req: Request, context: RouteContext<"/api/orders/[id]">) {
  return respond(req, async () => order(await routeId(context)));
}
export function PATCH(req: Request, context: RouteContext<"/api/orders/[id]">) {
  return respond(req, async (actor) =>
    changeOrder(await routeId(context), await body(req, orderPatch), actor),
  );
}
