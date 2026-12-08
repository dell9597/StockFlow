import { adjust } from "@/server/inventory";
import { respond, body } from "@/server/http";
import { adjustmentBody } from "@/server/validation";
export function POST(req: Request) {
  return respond(req, async (actor) => adjust(await body(req, adjustmentBody), actor), 201);
}
