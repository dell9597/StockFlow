import { recentOrders } from "@/server/dashboard";
import { respond, query } from "@/server/http";
import { dashboardQuery } from "@/server/validation";
export function GET(req: Request) {
  return respond(req, async () => recentOrders(query(req, dashboardQuery)));
}
