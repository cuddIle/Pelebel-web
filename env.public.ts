import { z } from "zod"
import { isBuildPhase } from "@/utils/build"

const envPublicSchema = z.object({
	NODE_ENV: z.enum(["development", "production", "test"]),
	NEXT_PUBLIC_APP_URL: z.string().url(),
})

const raw = {
	NODE_ENV: process.env.NODE_ENV,
	NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
}

export const envPublic =
	typeof window !== "undefined" || isBuildPhase
		? (raw as z.infer<typeof envPublicSchema>)
		: envPublicSchema.parse(raw)
