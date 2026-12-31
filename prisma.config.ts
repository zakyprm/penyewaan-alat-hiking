import "dotenv/config";
import { defineConfig } from "prisma/config";

const configuredUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
const migrationUrl = configuredUrl ? new URL(configuredUrl) : undefined;

// Neon memakai hostname -pooler untuk traffic aplikasi; migrasi memerlukan koneksi langsung.
if (migrationUrl?.hostname.endsWith(".neon.tech")) {
  migrationUrl.hostname = migrationUrl.hostname.replace(/-pooler(?=\.)/, "");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: migrationUrl?.toString(),
  },
});
