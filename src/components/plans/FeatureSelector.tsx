"use client"

import { Box, Flex, Loader, Stack, Text, Title } from "@mantine/core"
import { useEffect, useState } from "react"
import type { FeatureTier, Plan, PlanSize } from "@/types"
import { FeatureTierCard } from "./FeatureTierCard"
import { FEATURE_TIER_CONFIG, formatPrice } from "./plans-config"

interface FeatureSelectorProps {
	tier: Exclude<PlanSize, "enterprise">
	onSelectFeature: (featureId: FeatureTier) => void
	selectedFeature?: FeatureTier | null
	showSignInLink?: boolean
}

export function FeatureSelector({
	tier,
	onSelectFeature,
	selectedFeature: controlledSelected,
	showSignInLink = false,
}: FeatureSelectorProps) {
	const [internalSelected, setInternalSelected] = useState<FeatureTier | null>(null)
	const [plan, setPlan] = useState<Plan | null>(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function fetchPlans() {
			const response = await fetch("/api/plans")
			const data: Plan[] = await response.json()
			const foundPlan = data.find((p) => p.name === tier)
			setPlan(foundPlan || null)
			setLoading(false)
		}
		fetchPlans()
	}, [tier])

	// Support both controlled and uncontrolled modes
	const selectedFeature = controlledSelected ?? internalSelected

	const handleSelect = (featureId: FeatureTier) => {
		if (controlledSelected === undefined) {
			setInternalSelected(featureId)
		}
		onSelectFeature(featureId)
	}

	if (loading) {
		return (
			<Flex justify="center" align="center" h={200}>
				<Loader size="lg" />
			</Flex>
		)
	}

	if (!plan) {
		return (
			<Flex justify="center" align="center" h={200}>
				<Text c="red">Plan not found</Text>
			</Flex>
		)
	}

	const pricing = {
		basic: formatPrice(plan.basicPrice),
		advanced: formatPrice(plan.advancedPrice),
	}

	return (
		<Stack gap={32} align="center" w="100%">
			{/* Feature Cards */}
			<Flex
				gap={{ base: 16, sm: 24, md: 32 }}
				w="100%"
				justify="center"
				direction={{ base: "column", md: "row" }}
				align={{ base: "center", md: "stretch" }}
				maw={800}
				mx="auto"
			>
				{FEATURE_TIER_CONFIG.map((feature) => (
					<Box
						key={feature.id}
						flex={{ base: "0 0 auto", md: 1 }}
						w={{ base: "100%", md: "auto" }}
						maw={380}
					>
						<FeatureTierCard
							config={feature}
							price={pricing[feature.id]}
							selected={selectedFeature === feature.id}
							onClick={() => handleSelect(feature.id)}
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

interface FeatureSelectorHeaderProps {
	planTitle: string
}

export function FeatureSelectorHeader({ planTitle }: FeatureSelectorHeaderProps) {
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
				Choose Your Features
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
				{planTitle} plan selected
			</Text>
		</Stack>
	)
}
