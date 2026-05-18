import { envPublic, envServer } from "@env/server"
import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { emailOTP } from "better-auth/plugins"
import { Resend } from "resend"
import { renderOTPEmail } from "@/components/OtpEmail"
import { prisma } from "@/lib/prisma"

const otpEmailConfig = {
	"forget-password": {
		subject: "Reset Your Password",
		title: "Reset Your Password",
		description: "You requested to reset your password. Use the verification code below:",
	},
	"email-verification": {
		subject: "Verify Your Email",
		title: "Verify Your Email",
		description: "Please verify your email address using the code below:",
	},
	"sign-in": {
		subject: "Sign In Verification",
		title: "Sign In Verification",
		description: "Use the verification code below to sign in:",
	},
} as const

type OTPType = keyof typeof otpEmailConfig

function createAuth() {
	const resend = new Resend(envServer.RESEND_API_KEY)

	return betterAuth({
		database: prismaAdapter(prisma, {
			provider: "postgresql",
		}),
		logger: {
			disabled: false,
			level: "warn", // Only log warnings and errors, not redirects
		},
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: false,
		},
		plugins: [
			emailOTP({
				async sendVerificationOTP({ email, otp, type }) {
					const config = otpEmailConfig[type as OTPType]
					const html = renderOTPEmail({
						title: config.title,
						description: config.description,
						code: otp,
					})

					resend.emails
						.send({
							from: envServer.RESEND_FROM_EMAIL,
							to: email,
							subject: config.subject,
							html,
						})
						.catch((error) => {
							console.error("Failed to send email:", error)
						})
				},
			}),
		],
		socialProviders: {
			google: {
				clientId: envServer.GOOGLE_CLIENT_ID,
				clientSecret: envServer.GOOGLE_CLIENT_SECRET,
			},
			facebook: {
				clientId: envServer.FACEBOOK_CLIENT_ID,
				clientSecret: envServer.FACEBOOK_CLIENT_SECRET,
			},
		},
		baseURL: envPublic.NEXT_PUBLIC_APP_URL,
		basePath: "/api/auth",
	})
}

export const auth = createAuth()
