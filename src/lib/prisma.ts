import { envPublic, envServer } from "@env/server"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"

const globalForPrisma = globalThis as unknown as {
	prisma: PrismaClient | undefined
}

const pool = new Pool({ connectionString: envServer.DATABASE_URL })
const adapter = new PrismaPg(pool)

export const prisma =
	globalForPrisma.prisma ??
	new PrismaClient({
		adapter,
		log: envPublic.NODE_ENV === "production" ? ["error"] : ["query", "error", "warn"],
	})

if (envPublic.NODE_ENV !== "production") globalForPrisma.prisma = prisma
