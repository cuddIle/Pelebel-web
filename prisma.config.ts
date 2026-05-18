import path from "node:path"
import { config } from "dotenv"
import { defineConfig } from "prisma/config"

// Load .env file for Prisma CLI
config({ path: path.resolve(__dirname, ".env") })

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
	throw new Error("DATABASE_URL environment variable is required")
}

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: {
		path: "prisma/migrations",
		seed: "npx tsx prisma/seed.ts",
	},
	datasource: {
		url: databaseUrl,
	},
})
