import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const cache = globalThis as typeof globalThis & { stockflowDb?: PrismaClient };
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("Database unavailable");
  return (cache.stockflowDb ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  }));
}
