import { summary } from "@/server/dashboard";
import { respond, query } from "@/server/http";
import { dashboardQuery } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => summary(query(req, dashboardQuery)));
}
