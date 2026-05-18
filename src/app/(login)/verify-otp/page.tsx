"use client"

import { Anchor, Center, Flex, PinInput, Stack, Text, Title } from "@mantine/core"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { AvatarHalf } from "@/components/AvatarHalf"
import { authClient } from "@/lib/auth-client"

export default function VerifyOtp() {
	const router = useRouter()
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState("")
	const [email, setEmail] = useState<string>("")

	useEffect(() => {
		if (typeof window !== "undefined") {
			const storedEmail = sessionStorage.getItem("resetPasswordEmail")
			if (!storedEmail) {
				router.push("/forgot-password")
			} else {
				setEmail(storedEmail)
			}
		}
	}, [router])

	const [code, setCode] = useState("")

	const handleComplete = async (value: string) => {
		if (!email) {
			setError("Email not found. Please start over.")
			return
		}

		setError("")

		await authClient.emailOtp.checkVerificationOtp({
			email: email,
			type: "forget-password",
			otp: value,
			fetchOptions: {
				onRequest: () => {
					setLoading(true)
				},
				onSuccess: () => {
					setLoading(false)
					if (typeof window !== "undefined") {
						sessionStorage.setItem("resetPasswordVerified", "true")
						sessionStorage.setItem("resetPasswordOtp", value)
					}
					router.push("/reset-password")
				},
				onError: (ctx) => {
					setLoading(false)
					setError(ctx.error.message || "Invalid verification code")
					setCode("")
				},
			},
		})
	}

	const handleResend = async () => {
		if (!email) return

		setError("")

		await authClient.forgetPassword.emailOtp({
			email: email,
			fetchOptions: {
				onRequest: () => {
					setLoading(true)
				},
				onSuccess: () => {
					setLoading(false)
				},
				onError: (ctx) => {
					setLoading(false)
					setError(ctx.error.message || "Failed to resend code")
				},
			},
		})
	}

	if (!email) {
		return null
	}

	return (
		<AvatarHalf>
			<Center w="100%" h="100%">
				<Stack gap={24} w="100%" maw={400} mx="auto">
					<Stack gap={16} align="center">
						<Stack gap={8} w="100%">
							<Title order={2} size={28} fw={600} ta="center" c="#101828">
								Verify Code
							</Title>
							<Text size="md" c="#475467" ta="center">
								Enter the 6-digit code sent to {email}
							</Text>
						</Stack>
					</Stack>

					{error && (
						<Text size="sm" c="red" ta="center">
							{error}
						</Text>
					)}

					<Stack gap={16}>
						<Stack gap={8}>
							<Text size="sm" fw={500} c="#344054">
								Verification Code*
							</Text>
							<Center>
								<PinInput
									length={6}
									value={code}
									onChange={setCode}
									onComplete={handleComplete}
									disabled={loading}
									placeholder=""
									mask={false}
									styles={{
										root: {
											gap: 16,
										},
										input: {
											borderColor: "#d0d5dd",
											borderWidth: 1,
											borderStyle: "solid",
											fontSize: 20,
											fontWeight: 600,
											width: 48,
											height: 48,
											borderRadius: 8,
											textAlign: "center",
										},
									}}
								/>
							</Center>
						</Stack>

						<Flex gap={4} justify="center" align="center">
							<Text size="sm" c="#475467">
								Didn't receive the code?
							</Text>
							<Anchor
								size="sm"
								fw={600}
								c="#0057ff"
								onClick={handleResend}
								style={{ cursor: "pointer" }}
							>
								Resend
							</Anchor>
						</Flex>
					</Stack>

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
