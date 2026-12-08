import { Prisma } from "@prisma/client";
import { z } from "zod";
import { authorize } from "./identity";
import { id } from "./validation";

import { ApiError } from "./errors";
export function query<S extends z.ZodType>(req: Request, schema: S) {
  const params = new URL(req.url).searchParams;
  for (const key of params.keys())
    if (params.getAll(key).length > 1)
      throw new ApiError(400, "INVALID_QUERY", "Repeated query parameter");
  return schema.parse(Object.fromEntries(params));
}
export async function body<S extends z.ZodType>(req: Request, schema: S) {
  if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    throw new ApiError(415, "MEDIA_TYPE", "Expected application/json");
  let value: unknown;
  try {
    value = await req.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Malformed JSON");
  }
  return schema.parse(value);
}
type Context = { params: Promise<{ id: string }> };
export async function routeId(context: Context) {
  return id.parse((await context.params).id);
}
function failure(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return new ApiError(409, "DUPLICATE", "Value already exists");
    if (err.code === "P2025") return new ApiError(404, "NOT_FOUND", "Resource not found");
    if (["P2002", "P2003", "P2004", "P2014", "P2034", "P2020"].includes(err.code))
      return new ApiError(409, "CONFLICT", "Operation conflicts with existing data");
  }
  console.error(
    "StockFlow API error",
    err instanceof Prisma.PrismaClientKnownRequestError
      ? err.code
      : err instanceof Error
        ? err.name
        : "Unknown",
  );
  return new ApiError(500, "INTERNAL_ERROR", "Request could not be completed");
}
export async function respond(
  req: Request,
  work: (actor: string) => Promise<unknown>,
  status = 200,
) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    return Response.json({ data: await work(await authorize(req)) }, { status, headers });
  } catch (err) {
    if (err instanceof z.ZodError)
      return Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input",
            issues: err.issues.map(({ path, message }) => ({ path, message })),
          },
        },
        { status: 422, headers },
      );
    const e = failure(err);
    return Response.json(
      { error: { code: e.code, message: e.message } },
      { status: e.status, headers },
    );
  }
}
