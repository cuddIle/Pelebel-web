"use client"

import {
	Anchor,
	Button,
	Center,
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
import { signIn, signUp } from "@/lib/auth-client"

export default function SignUp() {
	const router = useRouter()
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState("")

	const form = useForm({
		initialValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
		validate: {
			name: (value: string) => (value.length > 0 ? null : "Name is required"),
			email: (value: string) => (/^\S+@\S+$/.test(value) ? null : "Invalid email"),
			password: (value: string) =>
				value.length < 8 ? "Password must be at least 8 characters" : null,
			confirmPassword: (value: string, values: { password: string }) =>
				value !== values.password ? "Passwords do not match" : null,
		},
	})

	const handleSubmit = form.onSubmit(
		async (values: { name: string; email: string; password: string; confirmPassword: string }) => {
			setError("")

			await signUp.email({
				email: values.email,
				password: values.password,
				name: values.name,
				fetchOptions: {
					onRequest: () => {
						setLoading(true)
					},
					onSuccess: async () => {
						// Auto sign in after successful signup
						await signIn.email({
							email: values.email,
							password: values.password,
							fetchOptions: {
								onRequest: () => {
									setLoading(true)
								},
								onSuccess: () => {
									setLoading(false)
									router.push("/")
									router.refresh()
								},
								onError: (ctx) => {
									setLoading(false)
									setError(
										ctx.error.message ||
											"Account created but sign in failed. Please try signing in."
									)
								},
							},
						})
					},
					onError: (ctx) => {
						setLoading(false)
						setError(ctx.error.message || "An error occurred")
					},
				},
			})
		}
	)

	const handleOAuthSignUp = (provider: "google" | "facebook") => {
		signIn.social({
			provider,
			callbackURL: "/",
		})
	}

	return (
		<AvatarHalf>
			<Center w="100%" h="100%">
				<Stack gap={16} w="100%" maw={400} mx="auto" mt={-10}>
					{/* Header */}
					<Stack gap={8} align="center">
						<Stack gap={4} w="100%">
							<Title order={2} size={28} fw={600} ta="center" c="#101828">
								Sign up
							</Title>
							<Text size="sm" c="#475467" ta="center">
								Start your 30-day free trial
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
								label="Name*"
								placeholder="Enter your name"
								size="sm"
								required
								{...form.getInputProps("name")}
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
							<PasswordInput
								label="Retype password*"
								placeholder="••••••••"
								size="sm"
								required
								{...form.getInputProps("confirmPassword")}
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
									Sign up
								</Button>

								<Button
									type="button"
									fullWidth
									size="sm"
									variant="outline"
									c="#344054"
									onClick={() => handleOAuthSignUp("google")}
									leftSection={<Image src="/Desktop/google-icon.svg" alt="Google" w={18} h={18} />}
									styles={{
										root: {
											borderColor: "#d0d5dd",
											color: "#344054",
										},
									}}
								>
									Sign up with Google
								</Button>

								<Button
									type="button"
									fullWidth
									size="sm"
									variant="outline"
									c="#344054"
									onClick={() => handleOAuthSignUp("facebook")}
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
									Sign up with Facebook
								</Button>
							</Stack>
						</Stack>
					</form>

					{/* Sign up link */}
					<Flex gap={4} justify="center" align="center">
						<Text size="sm" c="#475467">
							Allready have an account?
						</Text>
						<Anchor component={Link} href="/signin" size="sm" fw={600} c="#0057ff">
							Sign in
						</Anchor>
					</Flex>
				</Stack>
			</Center>
		</AvatarHalf>
	)
}
