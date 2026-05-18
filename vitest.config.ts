import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
			"@env/server": path.resolve(__dirname, "./env.server.ts"),
			"@env/public": path.resolve(__dirname, "./env.public.ts"),
			"server-only": path.resolve(__dirname, "./src/utils/server-only-mock.ts"),
		},
	},
	test: {
		environment: "node",
		globals: true,
		env: {
			NODE_ENV: "test",
			NEXT_PUBLIC_APP_URL: "http://localhost:3000",
			DATABASE_URL: "postgresql://test:test@localhost:5432/test",
			BETTER_AUTH_SECRET: "test-secret-that-is-long-enough-for-validation",
			GOOGLE_CLIENT_ID: "test-google-client-id",
			GOOGLE_CLIENT_SECRET: "test-google-client-secret",
			FACEBOOK_CLIENT_ID: "test-facebook-client-id",
			FACEBOOK_CLIENT_SECRET: "test-facebook-client-secret",
			RESEND_API_KEY: "re_test_placeholder",
			RESEND_FROM_EMAIL: "test@example.com",
			ARGON2_TIME_COST: "2",
			ARGON2_MEMORY_COST: "65536",
			ARGON2_PARALLELISM: "1",
		},
	},
})
