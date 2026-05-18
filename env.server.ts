import "server-only"

import { z } from "zod"
import { isBuildPhase } from "@/utils/build"

export { envPublic } from "./env.public"

const envServerSchema = z.object({
	DATABASE_URL: z.string().url(),
	BETTER_AUTH_SECRET: z.string().min(32),
	GOOGLE_CLIENT_ID: z.string().min(1),
	GOOGLE_CLIENT_SECRET: z.string().min(1),
	FACEBOOK_CLIENT_ID: z.string().min(1),
	FACEBOOK_CLIENT_SECRET: z.string().min(1),
	RESEND_API_KEY: z.string().min(1),
	RESEND_FROM_EMAIL: z.string().email(),
	ARGON2_TIME_COST: z.coerce.number().int().min(1),
	ARGON2_MEMORY_COST: z.coerce.number().int().min(1024),
	ARGON2_PARALLELISM: z.coerce.number().int().min(1),
})

export const envServer = isBuildPhase
	? (process.env as unknown as z.infer<typeof envServerSchema>)
	: envServerSchema.parse(process.env)
