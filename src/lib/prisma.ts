/**
 * lib/prisma.ts
 * Prisma v7 singleton with @prisma/adapter-pg.
 * Passes connectionString directly to avoid @types/pg version conflicts.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL ??
    "postgresql://origyn_user:origyn_secret@localhost:5432/origyn_db";

  // PrismaPg accepts a connection string directly (no need to construct pg.Pool)
  const adapter = new PrismaPg({ connectionString } as any);
  return new PrismaClient({ adapter } as any);
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
