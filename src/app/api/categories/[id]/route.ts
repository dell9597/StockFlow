import { updateCategory, deleteCategory } from "@/server/catalog";
import { respond, routeId, body } from "@/server/http";
import { categoryBody } from "@/server/validation";
export function PATCH(req: Request, context: RouteContext<"/api/categories/[id]">) {
  return respond(req, async () =>
    updateCategory(await routeId(context), (await body(req, categoryBody)).name),
  );
}
export function DELETE(req: Request, context: RouteContext<"/api/categories/[id]">) {
  return respond(req, async () => deleteCategory(await routeId(context)));
}
