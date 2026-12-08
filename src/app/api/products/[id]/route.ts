import { product, updateProduct, retireProduct } from "@/server/catalog";
import { respond, routeId, body } from "@/server/http";
import { productPatch } from "@/server/validation";
export function GET(req: Request, context: RouteContext<"/api/products/[id]">) {
  return respond(req, async () => product(await routeId(context)));
}
export function PATCH(req: Request, context: RouteContext<"/api/products/[id]">) {
  return respond(req, async () =>
    updateProduct(await routeId(context), await body(req, productPatch)),
  );
}
export function DELETE(req: Request, context: RouteContext<"/api/products/[id]">) {
  return respond(req, async () => retireProduct(await routeId(context)));
}
