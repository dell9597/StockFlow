import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ApiError } from "./errors";
import { db } from "./db";

export async function authorize(req: Request) {
  const token = process.env.STOCKFLOW_TEST_API_TOKEN;
  const actor = process.env.STOCKFLOW_TEST_ACTOR_ID;
  if (
    process.env.NODE_ENV === "production" ||
    process.env.STOCKFLOW_TEST_API_ENABLED !== "true" ||
    !token ||
    token.length < 32 ||
    !z.uuid().safeParse(actor).success ||
    !actor
  )
    throw new ApiError(503, "API_DISABLED", "Test API is disabled");
  const digest = (v: string) => createHash("sha256").update(v).digest();
  if (!timingSafeEqual(digest(req.headers.get("authorization") ?? ""), digest("Bearer " + token)))
    throw new ApiError(401, "UNAUTHORIZED", "Valid test credential required");
  if (!(await db().user.findUnique({ where: { id: actor }, select: { id: true } })))
    throw new ApiError(503, "API_DISABLED", "Test actor unavailable");
  return actor;
}
