import { respond } from "@/server/http";
export function GET(request: Request) {
  return respond(request, async () => ({ service: "stockflow", status: "ok" }));
}
