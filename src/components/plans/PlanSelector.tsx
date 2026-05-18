"use client"

import { Box, Flex, Loader, Stack, Text, Title } from "@mantine/core"
import { useEffect, useState } from "react"
import type { Plan, PlanSize } from "@/types"
import { PlanSizeCard } from "./PlanSizeCard"
import { PLAN_UI_CONFIG } from "./plans-config"

interface PlanSelectorProps {
	onSelectPlan: (planId: PlanSize) => void
	showSignInLink?: boolean
}

export function PlanSelector({ onSelectPlan, showSignInLink = false }: PlanSelectorProps) {
	const [selectedPlan, setSelectedPlan] = useState<PlanSize | null>(null)
	const [plans, setPlans] = useState<Plan[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function fetchPlans() {
			const response = await fetch("/api/plans")
			const data = await response.json()
			setPlans(data)
			setLoading(false)
		}
		fetchPlans()
	}, [])

	if (loading) {
		return (
			<Flex justify="center" align="center" h={200}>
				<Loader size="lg" />
			</Flex>
		)
	}

	// Build plan cards from API data + static UI config
	const planCards = [
		...plans.map((plan) => {
			const uiConfig = PLAN_UI_CONFIG[plan.name] || {
				useCases: [],
				image: "/Desktop/plan-default.png",
			}
			return {
				id: plan.name as PlanSize,
				title: plan.name.charAt(0).toUpperCase() + plan.name.slice(1),
				subtitle: `Up to ${plan.studentLimit} Users`,
				useCases: uiConfig.useCases,
				image: uiConfig.image,
				badge: uiConfig.badge,
				isEnterprise: plan.isEnterprise,
			}
		}),
		// Add enterprise as a static option (not from DB)
		{
			id: "enterprise" as PlanSize,
			title: "Enterprise",
			subtitle: "Unlimited Users",
			useCases: PLAN_UI_CONFIG.enterprise.useCases,
			image: PLAN_UI_CONFIG.enterprise.image,
			badge: PLAN_UI_CONFIG.enterprise.badge,
			isEnterprise: true,
		},
	]

	return (
		<Stack gap={32} align="center" w="100%">
			{/* Plan Cards */}
			<Flex
				gap={{ base: 16, sm: 20, md: 24 }}
				w="100%"
				justify="center"
				direction={{ base: "column", sm: "row" }}
				align={{ base: "center", sm: "stretch" }}
			>
				{planCards.map((plan) => (
					<Box
						key={plan.id}
						flex={{ base: "0 0 auto", sm: 1 }}
						maw={{ base: "100%", sm: 280 }}
						w={{ base: "100%", sm: "auto" }}
					>
						<PlanSizeCard
							config={plan}
							selected={selectedPlan === plan.id}
							onSelect={() => setSelectedPlan(plan.id)}
							onContinue={() => onSelectPlan(plan.id)}
							isEnterprise={plan.isEnterprise}
						/>
					</Box>
				))}
			</Flex>

			{/* Footer text */}
			{showSignInLink && (
				<Text size="sm" c="#667085" ta="center">
					Already have an account?{" "}
					<Text
						component="a"
						href="/signin"
						c="#0057ff"
						fw={500}
						style={{ textDecoration: "none" }}
					>
						Sign in
					</Text>
				</Text>
			)}
		</Stack>
	)
}

interface PlanSelectorHeaderProps {
	title?: string
	subtitle?: string
}

export function PlanSelectorHeader({
	title = "Choose Your Plan",
	subtitle = "Select the plan that best fits your needs",
}: PlanSelectorHeaderProps) {
	return (
		<Stack gap={12} align="center" maw={600} mx="auto">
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
				{title}
			</Title>
			<Text
				size="lg"
				c="#475467"
				ta="center"
				style={{
					lineHeight: "28px",
					fontSize: "clamp(14px, 2vw, 16px)",
				}}
			>
				{subtitle}
			</Text>
		</Stack>
	)
}
