import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // env() yerine process.env: `prisma generate` DATABASE_URL olmadan da çalışsın.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
