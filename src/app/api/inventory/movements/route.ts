import { movements } from "@/server/inventory";
import { respond, query } from "@/server/http";
import { movementQuery } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => movements(query(req, movementQuery)));
}
