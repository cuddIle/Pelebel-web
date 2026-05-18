"use client"

import {
	Anchor,
	Button,
	Center,
	Checkbox,
	Flex,
	Image,
	PasswordInput,
	Stack,
	Text,
	TextInput,
	Title,
} from "@mantine/core"
import { useForm } from "@mantine/form"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { AvatarHalf } from "@/components/AvatarHalf"
import { signIn } from "@/lib/auth-client"

export default function SignIn() {
	const router = useRouter()
	const [loading, setLoading] = useState(false)
	const [oauthLoading, setOauthLoading] = useState<string | null>(null)
	const [error, setError] = useState("")

	const form = useForm({
		initialValues: {
			email: "",
			password: "",
			rememberMe: false,
		},
		validate: {
			email: (value: string) => (/^\S+@\S+$/.test(value) ? null : "Invalid email"),
			password: (value: string) => (value.length > 0 ? null : "Password is required"),
		},
	})

	const handleSubmit = form.onSubmit(
		async (values: { email: string; password: string; rememberMe: boolean }) => {
			setError("")

			await signIn.email({
				email: values.email,
				password: values.password,
				fetchOptions: {
					onRequest: () => {
						setLoading(true)
					},
					onSuccess: () => {
						setLoading(false)
						router.push("/statistics")
						router.refresh()
					},
					onError: (ctx) => {
						setLoading(false)
						setError(`Received error ${ctx.error.message}`)
					},
				},
			})
		}
	)

	const handleOAuthSignIn = (provider: "google" | "facebook") => {
		setOauthLoading(provider)
		signIn.social({
			provider,
			callbackURL: "/students",
		})
	}

	return (
		<AvatarHalf>
			<Center w="100%" h="100%">
				<Stack gap={24} w="100%" maw={400} mx="auto">
					{/* Header */}
					<Stack gap={16} align="center">
						<Stack gap={8} w="100%">
							<Title order={2} size={28} fw={600} ta="center" c="#101828">
								Welcome back
							</Title>
							<Text size="md" c="#475467" ta="center">
								Welcome back! Please enter your details.
							</Text>
						</Stack>
					</Stack>

					{error && (
						<Text size="sm" c="red" ta="center">
							{error}
						</Text>
					)}

					<form onSubmit={handleSubmit}>
						{/* Form inputs */}
						<Stack gap={12}>
							<TextInput
								label="Email*"
								placeholder="Enter your email"
								size="sm"
								type="email"
								required
								{...form.getInputProps("email")}
								styles={{
									label: {
										fontSize: 13,
										fontWeight: 500,
										color: "#344054",
										marginBottom: 4,
									},
									input: {
										borderColor: "#d0d5dd",
									},
								}}
							/>
							<PasswordInput
								label="Password*"
								placeholder="••••••••"
								size="sm"
								required
								{...form.getInputProps("password")}
								styles={{
									label: {
										fontSize: 13,
										fontWeight: 500,
										color: "#344054",
										marginBottom: 4,
									},
									input: {
										borderColor: "#d0d5dd",
									},
								}}
							/>
						</Stack>

						{/* Actions */}
						<Stack gap={16} mt={16}>
							<Flex justify="space-between" align="center">
								<Checkbox
									label="Remember for 30 days"
									size="xs"
									{...form.getInputProps("rememberMe", { type: "checkbox" })}
									styles={{
										label: {
											fontSize: 14,
											fontWeight: 500,
											color: "#344054",
										},
									}}
								/>
								<Anchor component={Link} href="/forgot-password" size="sm" fw={600} c="#0057ff">
									Forgot password
								</Anchor>
							</Flex>

							<Stack gap={12}>
								<Button
									type="submit"
									fullWidth
									size="sm"
									bg="#0057ff"
									loading={loading}
									styles={{
										root: {
											"&:hover": {
												backgroundColor: "#0047cc",
											},
										},
									}}
								>
									Sign in
								</Button>

								<Button
									type="button"
									fullWidth
									size="sm"
									variant="outline"
									c="#344054"
									onClick={() => handleOAuthSignIn("google")}
									loading={oauthLoading === "google"}
									disabled={oauthLoading !== null}
									leftSection={<Image src="/Desktop/google-icon.svg" alt="Google" w={18} h={18} />}
									styles={{
										root: {
											borderColor: "#d0d5dd",
											color: "#344054",
										},
									}}
								>
									Sign in with Google
								</Button>

								<Button
									type="button"
									fullWidth
									size="sm"
									variant="outline"
									c="#344054"
									onClick={() => handleOAuthSignIn("facebook")}
									loading={oauthLoading === "facebook"}
									disabled={oauthLoading !== null}
									leftSection={
										<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
											<title>Facebook</title>
											<path
												d="M24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 17.9895 4.3882 22.954 10.125 23.8542V15.4688H7.07812V12H10.125V9.35625C10.125 6.34875 11.9166 4.6875 14.6576 4.6875C15.9701 4.6875 17.3438 4.92188 17.3438 4.92188V7.875H15.8306C14.34 7.875 13.875 8.80008 13.875 9.75V12H17.2031L16.6711 15.4688H13.875V23.8542C19.6118 22.954 24 17.9895 24 12Z"
												fill="#1877F2"
											/>
										</svg>
									}
									styles={{
										root: {
											borderColor: "#d0d5dd",
											color: "#344054",
										},
									}}
								>
									Sign in with Facebook
								</Button>
							</Stack>
						</Stack>
					</form>

					{/* Sign up link */}
					<Flex gap={4} justify="center" align="center">
						<Text size="sm" c="#475467">
							Don't have an account?
						</Text>
						<Anchor component={Link} href="/signup" size="sm" fw={600} c="#0057ff">
							Sign up
						</Anchor>
					</Flex>
				</Stack>
			</Center>
		</AvatarHalf>
	)
}
