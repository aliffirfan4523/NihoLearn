import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

// One client per server process, in production too. Each client opens its own
// connection pool, so creating one per request exhausts the database.
export const prisma = (globalForPrisma.prisma ??= createClient());
