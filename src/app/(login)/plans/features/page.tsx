"use client"

import { Box, Button, Flex, Text } from "@mantine/core"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { FiArrowLeft } from "react-icons/fi"
import { FeatureSelector, FeatureSelectorHeader } from "@/components/plans/FeatureSelector"
import type { PlanSize } from "@/types"

const VALID_TIERS = ["minimal", "professional"]

function FeaturesContent() {
	const router = useRouter()
	const searchParams = useSearchParams()
	const tier = searchParams.get("tier") as Exclude<PlanSize, "enterprise"> | null

	// Redirect if invalid tier
	if (!tier || !VALID_TIERS.includes(tier)) {
		router.push("/plans")
		return null
	}

	const planTitle = tier.charAt(0).toUpperCase() + tier.slice(1)

	const handleSelectFeature = (featureId: string) => {
		const returnUrl = encodeURIComponent(`/signup/account-setup?tier=${tier}&features=${featureId}`)
		router.push(`/signin?redirect=${returnUrl}`)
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

			<FeatureSelectorHeader planTitle={planTitle} />

			<Flex direction="column" flex={1} align="center" justify="center" mt={32}>
				<FeatureSelector tier={tier} onSelectFeature={handleSelectFeature} showSignInLink />
			</Flex>
		</Flex>
	)
}

export default function FeaturesPage() {
	return (
		<Suspense
			fallback={
				<Flex h="100%" align="center" justify="center">
					<Text c="#475467">Loading...</Text>
				</Flex>
			}
		>
			<FeaturesContent />
		</Suspense>
	)
}
