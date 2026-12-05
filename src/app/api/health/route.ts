export function GET() {
  return Response.json(
    { service: "stockflow", status: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
