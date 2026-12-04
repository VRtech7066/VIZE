// prisma.config.ts — Vize Platform

// Prisma v7: DB connection URL lives HERE, not in schema.prisma
import { defineConfig } from "prisma/config";
import "dotenv/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url:
      process.env["DATABASE_URL"] ??
      "postgresql://origyn_user:origyn_secret@localhost:5432/origyn_db",
  },
});
