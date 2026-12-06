import { PrismaClient } from "@prisma/client";

// ONE shared Prisma Client for the whole app.
//
// Why? Every `new PrismaClient()` opens its own pool of database connections.
// In development, Next.js reloads our files on every save, which would create a
// new client (and new connections) each time until MongoDB runs out of them.
// So we keep the client on `globalThis`, which survives those reloads, and
// reuse it. In production the module is loaded once, so this runs once.

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
