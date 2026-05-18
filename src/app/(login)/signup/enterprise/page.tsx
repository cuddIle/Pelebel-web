"use client"

import { Box, Button, Flex, Paper, Stack, Text, TextInput, Title } from "@mantine/core"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { FiArrowLeft, FiArrowRight } from "react-icons/fi"

export default function EnterpriseSignup() {
	const router = useRouter()
	const [orgId, setOrgId] = useState("")
	const [error, setError] = useState("")
	const [isValidating, setIsValidating] = useState(false)

	const handleContinue = async () => {
		if (!orgId.trim()) {
			setError("Please enter your Organization ID")
			return
		}

		setIsValidating(true)
		setError("")

		// TODO: Validate Organization ID with backend
		// Simulating API call
		await new Promise((resolve) => setTimeout(resolve, 1000))

		// Mock validation - replace with actual API call
		const isValid = orgId.length >= 6 // Example validation

		if (isValid) {
			// Navigate to account setup with org ID
			router.push(`/signup/account-setup?tier=enterprise&orgId=${orgId}`)
		} else {
			setError("Invalid Organization ID. Please check and try again.")
			setIsValidating(false)
		}
	}

	const handleContactSales = () => {
		router.push("/signup/contact-sales")
	}

	return (
		<Box h="100%" py={{ base: 16, sm: 24 }} px={{ base: 16, sm: 40, md: 80, lg: 120 }}>
			<Paper
				h="100%"
				radius={10}
				withBorder
				style={{ overflow: "hidden", backgroundColor: "white" }}
			>
				<Flex
					direction="column"
					h="100%"
					px={{ base: 16, sm: 32, md: 56, lg: 76 }}
					py={{ base: 24, sm: 32 }}
				>
					{/* Main content */}
					<Flex direction="column" flex={1} align="center" justify="center" mih={0}>
						<Stack gap={32} align="center" w="100%" maw={500}>
							{/* Header */}
							<Stack gap={0} align="center" w="100%">
								<Stack gap={12} align="center" w="100%">
									<Title
										order={1}
										size={36}
										fw={600}
										c="#101828"
										ta="center"
										style={{
											letterSpacing: "-0.72px",
											lineHeight: "44px",
											fontSize: "clamp(24px, 5vw, 36px)",
										}}
									>
										Enterprise Sign Up
									</Title>
								</Stack>
								<Text
									size="md"
									c="#475467"
									ta="center"
									mt={12}
									style={{
										lineHeight: "30px",
										fontSize: "clamp(14px, 2vw, 16px)",
									}}
								>
									Enter your Organization ID to continue
								</Text>
							</Stack>

							{/* Organization ID Input */}
							<Stack gap={16} w="100%">
								<TextInput
									label="Organization ID"
									placeholder="Enter your Organization ID"
									size="md"
									value={orgId}
									onChange={(e) => {
										setOrgId(e.target.value)
										setError("")
									}}
									error={error}
									styles={{
										label: {
											fontSize: 13,
											fontWeight: 500,
											color: "#344054",
											marginBottom: 4,
										},
									}}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !isValidating) {
											handleContinue()
										}
									}}
								/>

								<Button
									onClick={handleContinue}
									disabled={!orgId.trim() || isValidating}
									loading={isValidating}
									fullWidth
									size="md"
									bg="#0057ff"
									rightSection={!isValidating && <FiArrowRight size={20} />}
									styles={{
										root: {
											fontWeight: 600,
											fontSize: 14,
											"&:hover": {
												backgroundColor: "#0047cc",
											},
										},
									}}
								>
									{isValidating ? "Validating..." : "Continue"}
								</Button>
							</Stack>

							{/* Divider */}
							<Flex align="center" gap={16} w="100%">
								<Box style={{ flex: 1, height: 1, backgroundColor: "#eaecf0" }} />
								<Text size="sm" c="#667085" fw={500}>
									OR
								</Text>
								<Box style={{ flex: 1, height: 1, backgroundColor: "#eaecf0" }} />
							</Flex>

							{/* Contact Sales Option */}
							<Stack gap={12} w="100%" align="center">
								<Text size="sm" c="#475467" ta="center">
									Don't have an Organization ID yet?
								</Text>
								<Button
									onClick={handleContactSales}
									variant="outline"
									fullWidth
									size="md"
									styles={{
										root: {
											borderColor: "#d0d5dd",
											color: "#344054",
											fontWeight: 600,
											fontSize: 14,
											"&:hover": {
												backgroundColor: "#f9fafb",
											},
										},
									}}
								>
									Contact Sales
								</Button>
							</Stack>

							{/* Help Text */}
							<Paper p={16} radius={12} withBorder w="100%" bg="#f9fafb">
								<Stack gap={8}>
									<Text size="sm" fw={600} c="#101828">
										What is an Organization ID?
									</Text>
									<Text size="sm" c="#475467" style={{ lineHeight: "20px" }}>
										Your Organization ID is provided by our sales team after purchase. Check your
										welcome email or contact your account manager.
									</Text>
								</Stack>
							</Paper>
						</Stack>
					</Flex>

					{/* Navigation */}
					<Flex justify="center" gap={16} mt={24}>
						<Button
							component={Link}
							href="/signup/choose-plan"
							variant="subtle"
							color="gray"
							leftSection={<FiArrowLeft size={20} />}
							styles={{
								root: {
									color: "#475467",
									fontWeight: 600,
									fontSize: 14,
								},
							}}
						>
							Back to Plans
						</Button>
					</Flex>
				</Flex>
			</Paper>
		</Box>
	)
}
