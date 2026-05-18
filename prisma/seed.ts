import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import { config } from "dotenv"
import { Pool } from "pg"

config()

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
	// Create default plans
	const plans = [
		{
			name: "minimal",
			studentLimit: 3,
			isEnterprise: false,
			basicPrice: 500, // $5 in cents
			advancedPrice: 1200, // $12 in cents
		},
		{
			name: "professional",
			studentLimit: 30,
			isEnterprise: false,
			basicPrice: 3000, // $30 in cents
			advancedPrice: 5000, // $50 in cents
		},
	]

	for (const plan of plans) {
		await prisma.plan.upsert({
			where: { name: plan.name },
			update: plan,
			create: plan,
		})
	}

	console.log("Seed completed: Plans created")
}

main()
	.catch((e) => {
		console.error(e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
		await pool.end()
	})
