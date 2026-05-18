import { envPublic } from "@env/public"
import { emailOTPClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
	baseURL: envPublic.NEXT_PUBLIC_APP_URL,
	plugins: [emailOTPClient()],
})

export const { signIn, signUp, signOut, useSession } = authClient
