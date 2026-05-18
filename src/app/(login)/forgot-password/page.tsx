"use client"

import { Anchor, Button, Center, Flex, Stack, Text, TextInput, Title } from "@mantine/core"
import { useForm } from "@mantine/form"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { AvatarHalf } from "@/components/AvatarHalf"
import { authClient } from "@/lib/auth-client"

export default function ForgotPassword() {
	const router = useRouter()
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState("")

	const form = useForm({
		initialValues: {
			email: "",
		},
		validate: {
			email: (value: string) => (/^\S+@\S+$/.test(value) ? null : "Invalid email"),
		},
	})

	const handleSubmit = form.onSubmit(async (values: { email: string }) => {
		setError("")

		await authClient.forgetPassword.emailOtp({
			email: values.email,
			fetchOptions: {
				onRequest: () => {
					setLoading(true)
				},
				onSuccess: () => {
					setLoading(false)
					if (typeof window !== "undefined") {
						sessionStorage.setItem("resetPasswordEmail", values.email)
					}
					router.push("/verify-otp")
				},
				onError: (ctx) => {
					setLoading(false)
					setError(ctx.error.message || "An error occurred")
				},
			},
		})
	})

	return (
		<AvatarHalf>
			<Center w="100%" h="100%">
				<Stack gap={24} w="100%" maw={400} mx="auto">
					<Stack gap={16} align="center">
						<Stack gap={8} w="100%">
							<Title order={2} size={28} fw={600} ta="center" c="#101828">
								Forgot Password
							</Title>
							<Text size="md" c="#475467" ta="center">
								Enter your email address and we'll send you a verification code to reset your
								password.
							</Text>
						</Stack>
					</Stack>

					{error && (
						<Text size="sm" c="red" ta="center">
							{error}
						</Text>
					)}

					<form onSubmit={handleSubmit}>
						<Stack gap={16}>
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
								Send Verification Code
							</Button>
						</Stack>
					</form>

					<Flex gap={4} justify="center" align="center">
						<Text size="sm" c="#475467">
							Remember your password?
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
