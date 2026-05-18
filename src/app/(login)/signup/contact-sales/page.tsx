"use client"

import { Box, Button, Flex, Paper, Stack, Text, Textarea, TextInput, Title } from "@mantine/core"
import Link from "next/link"
import { useState } from "react"
import { FiArrowLeft, FiCheck } from "react-icons/fi"

const labelStyles = { fontSize: 13, fontWeight: 500, color: "#344054", marginBottom: 4 }

interface StepBadgeProps {
	step: number
}

function StepBadge({ step }: StepBadgeProps) {
	return (
		<Box
			style={{
				width: 20,
				height: 20,
				borderRadius: "50%",
				backgroundColor: "#0057ff",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				flexShrink: 0,
				marginTop: 2,
			}}
		>
			<Text size="xs" c="white" fw={700}>
				{step}
			</Text>
		</Box>
	)
}

interface SuccessViewProps {
	email: string
}

function SuccessView({ email }: SuccessViewProps) {
	return (
		<Box h="100%" py={{ base: 16, sm: 24 }} px={{ base: 16, sm: 40, md: 80, lg: 120 }}>
			<Paper h="100%" radius={10} withBorder style={{ overflow: "hidden", backgroundColor: "white" }}>
				<Flex
					direction="column"
					h="100%"
					px={{ base: 16, sm: 32, md: 56, lg: 76 }}
					py={{ base: 24, sm: 32 }}
					align="center"
					justify="center"
				>
					<Stack gap={32} align="center" maw={600}>
						<Box
							style={{
								width: 80,
								height: 80,
								borderRadius: "50%",
								backgroundColor: "#0057ff",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<FiCheck size={48} color="white" />
						</Box>
						<Stack gap={12} align="center">
							<Title
								order={1}
								size={36}
								fw={600}
								c="#101828"
								ta="center"
								style={{ letterSpacing: "-0.72px", lineHeight: "44px", fontSize: "clamp(24px, 5vw, 36px)" }}
							>
								Thank You!
							</Title>
							<Text size="md" c="#475467" ta="center" style={{ lineHeight: "30px", fontSize: "clamp(14px, 2vw, 16px)" }}>
								We've received your request for Enterprise pricing.
							</Text>
						</Stack>
						<Stack gap={16} w="100%">
							<Paper p={24} radius={12} withBorder>
								<Stack gap={12}>
									<Text size="sm" fw={600} c="#101828">
										What happens next?
									</Text>
									<Stack gap={8}>
										<Flex gap={12} align="flex-start">
											<StepBadge step={1} />
											<Text size="sm" c="#475467" style={{ flex: 1 }}>
												Our sales team will review your request within 1 business day
											</Text>
										</Flex>
										<Flex gap={12} align="flex-start">
											<StepBadge step={2} />
											<Text size="sm" c="#475467" style={{ flex: 1 }}>
												You'll receive a personalized quote via email at <strong>{email}</strong>
											</Text>
										</Flex>
										<Flex gap={12} align="flex-start">
											<StepBadge step={3} />
											<Text size="sm" c="#475467" style={{ flex: 1 }}>
												Once approved, you'll receive an invitation link to create your enterprise account
											</Text>
										</Flex>
									</Stack>
								</Stack>
							</Paper>
						</Stack>
						<Button
							component={Link}
							href="/signup"
							variant="outline"
							color="gray"
							leftSection={<FiArrowLeft size={20} />}
							styles={{ root: { borderColor: "#d0d5dd", color: "#475467", fontWeight: 600, fontSize: 14 } }}
						>
							Back to Sign Up
						</Button>
					</Stack>
				</Flex>
			</Paper>
		</Box>
	)
}

interface ContactFormData {
	companyName: string
	fullName: string
	email: string
	phone: string
	studentCount: string
	message: string
}

interface ContactFormProps {
	formData: ContactFormData
	onChange: (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
	onSubmit: (e: React.FormEvent) => void
}

function ContactForm({ formData, onChange, onSubmit }: ContactFormProps) {
	return (
		<form onSubmit={onSubmit} style={{ width: "100%" }}>
			<Stack gap={16}>
				<TextInput label="Company/School Name" placeholder="Enter your organization name" required value={formData.companyName} onChange={onChange("companyName")} styles={{ label: labelStyles }} />
				<TextInput label="Full Name" placeholder="Enter your full name" required value={formData.fullName} onChange={onChange("fullName")} styles={{ label: labelStyles }} />
				<TextInput label="Work Email" type="email" placeholder="you@company.com" required value={formData.email} onChange={onChange("email")} styles={{ label: labelStyles }} />
				<TextInput label="Phone Number" type="tel" placeholder="+1 (555) 000-0000" required value={formData.phone} onChange={onChange("phone")} styles={{ label: labelStyles }} />
				<TextInput label="Number of Students" placeholder="e.g., 500" required value={formData.studentCount} onChange={onChange("studentCount")} styles={{ label: labelStyles }} />
				<Textarea label="Message (Optional)" placeholder="Tell us about your needs..." rows={4} value={formData.message} onChange={onChange("message")} styles={{ label: labelStyles }} />
				<Button
					type="submit"
					fullWidth
					size="md"
					mt={8}
					bg="#0057ff"
					styles={{ root: { fontWeight: 600, fontSize: 14, "&:hover": { backgroundColor: "#0047cc" } } }}
				>
					Submit Request
				</Button>
			</Stack>
		</form>
	)
}

export default function ContactSales() {
	const [formData, setFormData] = useState<ContactFormData>({
		companyName: "",
		fullName: "",
		email: "",
		phone: "",
		studentCount: "",
		message: "",
	})
	const [submitted, setSubmitted] = useState(false)

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault()
		// TODO: Send form data to backend/API
		setSubmitted(true)
	}

	const handleChange =
		(field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			setFormData((prev) => ({ ...prev, [field]: e.target.value }))
		}

	if (submitted) return <SuccessView email={formData.email} />

	return (
		<Box h="100%" py={{ base: 16, sm: 24 }} px={{ base: 16, sm: 40, md: 80, lg: 120 }}>
			<Paper h="100%" radius={10} withBorder style={{ overflow: "hidden", backgroundColor: "white" }}>
				<Flex direction="column" h="100%" px={{ base: 16, sm: 32, md: 56, lg: 76 }} py={{ base: 24, sm: 32 }}>
					<Flex direction="column" flex={1} align="center" justify="flex-start" style={{ overflowY: "auto" }}>
						<Stack gap={32} align="center" w="100%" maw={600}>
							<Stack gap={0} align="center" w="100%">
								<Title
									order={1}
									fw={600}
									c="#101828"
									ta="center"
									style={{ letterSpacing: "-0.72px", lineHeight: "44px", fontSize: "clamp(24px, 5vw, 36px)" }}
								>
									Contact Sales
								</Title>
								<Text size="md" c="#475467" ta="center" mt={12} style={{ lineHeight: "30px", fontSize: "clamp(14px, 2vw, 16px)" }}>
									Get a personalized quote for your school or organization
								</Text>
							</Stack>
							<ContactForm formData={formData} onChange={handleChange} onSubmit={handleSubmit} />
						</Stack>
					</Flex>
					<Flex justify="center" gap={16} mt={24}>
						<Button
							component={Link}
							href="/signup/choose-plan"
							variant="subtle"
							color="gray"
							leftSection={<FiArrowLeft size={20} />}
							styles={{ root: { color: "#475467", fontWeight: 600, fontSize: 14 } }}
						>
							Back to Plans
						</Button>
					</Flex>
				</Flex>
			</Paper>
		</Box>
	)
}
