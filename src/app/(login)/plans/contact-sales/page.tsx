"use client"

import { Box, Button, Flex, Stack, Text, Textarea, TextInput, Title } from "@mantine/core"
import { useForm } from "@mantine/form"
import Link from "next/link"
import { useState } from "react"
import { FiArrowLeft, FiCheckCircle } from "react-icons/fi"

interface ContactFormValues {
	companyName: string
	fullName: string
	email: string
	phone: string
	message: string
}

export default function ContactSalesPage() {
	const [submitted, setSubmitted] = useState(false)

	const form = useForm<ContactFormValues>({
		initialValues: {
			companyName: "",
			fullName: "",
			email: "",
			phone: "",
			message: "",
		},
		validate: {
			companyName: (value) => (value.length < 2 ? "Company name is required" : null),
			fullName: (value) => (value.length < 2 ? "Full name is required" : null),
			email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? null : "Valid email is required"),
		},
	})

	const handleSubmit = form.onSubmit(async (_values) => {
		// TODO: Send to backend
		setSubmitted(true)
	})

	if (submitted) {
		return (
			<Flex
				direction="column"
				h="100%"
				px={{ base: 16, sm: 32, md: 56, lg: 76 }}
				py={{ base: 24, sm: 32 }}
				align="center"
				justify="center"
			>
				<Stack gap={24} align="center" maw={400}>
					<Box
						style={{
							width: 64,
							height: 64,
							borderRadius: "50%",
							backgroundColor: "#ecfdf3",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<FiCheckCircle size={32} color="#16a34a" />
					</Box>
					<Title order={2} size={24} fw={600} c="#101828" ta="center">
						Thank you for reaching out
					</Title>
					<Text size="md" c="#475467" ta="center">
						Our team will review your request and get back to you within 1-2 business days.
					</Text>
					<Button
						component={Link}
						href="/plans"
						variant="outline"
						color="gray"
						styles={{
							root: {
								borderColor: "#d0d5dd",
								color: "#344054",
								fontWeight: 600,
							},
						}}
					>
						Back to plans
					</Button>
				</Stack>
			</Flex>
		)
	}

	return (
		<Flex
			direction="column"
			h="100%"
			px={{ base: 16, sm: 32, md: 56, lg: 76 }}
			py={{ base: 24, sm: 32 }}
		>
			{/* Back button */}
			<Box>
				<Button
					component={Link}
					href="/plans"
					variant="subtle"
					color="gray"
					leftSection={<FiArrowLeft size={18} />}
					styles={{
						root: {
							color: "#475467",
							fontWeight: 500,
							fontSize: 14,
						},
					}}
				>
					Back to plans
				</Button>
			</Box>

			{/* Main content */}
			<Flex direction="column" flex={1} align="center" justify="center" mih={0}>
				<Stack gap={32} w="100%" maw={500}>
					{/* Header */}
					<Stack gap={12} align="center">
						<Title
							order={1}
							size={32}
							fw={600}
							c="#101828"
							ta="center"
							style={{
								letterSpacing: "-0.64px",
								lineHeight: "40px",
							}}
						>
							Contact Sales
						</Title>
						<Text size="md" c="#475467" ta="center">
							Tell us about your organization and we'll help you find the right solution.
						</Text>
					</Stack>

					{/* Form */}
					<form onSubmit={handleSubmit}>
						<Stack gap={20}>
							<TextInput
								label="Company / School Name"
								placeholder="Your organization name"
								{...form.getInputProps("companyName")}
								styles={{
									label: {
										fontSize: 14,
										fontWeight: 500,
										color: "#344054",
										marginBottom: 6,
									},
									input: {
										borderColor: "#d0d5dd",
									},
								}}
							/>

							<Flex gap={16} direction={{ base: "column", sm: "row" }}>
								<TextInput
									label="Full Name"
									placeholder="Your name"
									flex={1}
									{...form.getInputProps("fullName")}
									styles={{
										label: {
											fontSize: 14,
											fontWeight: 500,
											color: "#344054",
											marginBottom: 6,
										},
										input: {
											borderColor: "#d0d5dd",
										},
									}}
								/>

								<TextInput
									label="Email"
									placeholder="you@company.com"
									flex={1}
									{...form.getInputProps("email")}
									styles={{
										label: {
											fontSize: 14,
											fontWeight: 500,
											color: "#344054",
											marginBottom: 6,
										},
										input: {
											borderColor: "#d0d5dd",
										},
									}}
								/>
							</Flex>

							<TextInput
								label="Phone (optional)"
								placeholder="+1 (555) 000-0000"
								{...form.getInputProps("phone")}
								styles={{
									label: {
										fontSize: 14,
										fontWeight: 500,
										color: "#344054",
										marginBottom: 6,
									},
									input: {
										borderColor: "#d0d5dd",
									},
								}}
							/>

							<Textarea
								label="Message (optional)"
								placeholder="Tell us about your needs..."
								rows={4}
								{...form.getInputProps("message")}
								styles={{
									label: {
										fontSize: 14,
										fontWeight: 500,
										color: "#344054",
										marginBottom: 6,
									},
									input: {
										borderColor: "#d0d5dd",
									},
								}}
							/>

							<Button
								type="submit"
								fullWidth
								size="md"
								bg="#0057ff"
								mt={8}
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
								Submit Request
							</Button>
						</Stack>
					</form>
				</Stack>
			</Flex>
		</Flex>
	)
}
