"use client"

import { Box, Button, Flex, Paper, Text } from "@mantine/core"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { FiArrowLeft, FiArrowRight } from "react-icons/fi"
import { FeatureSelector, FeatureSelectorHeader } from "@/components/plans/FeatureSelector"
import type { FeatureTier, PlanSize } from "@/types"

const VALID_TIERS = ["minimal", "professional"]

function ChooseFeaturesContent() {
	const router = useRouter()
	const searchParams = useSearchParams()
	const tier = searchParams.get("tier") as Exclude<PlanSize, "enterprise"> | null

	const [selectedFeature, setSelectedFeature] = useState<FeatureTier | null>(null)

	// Redirect if no tier specified
	if (!tier || !VALID_TIERS.includes(tier)) {
		router.push("/signup/choose-plan")
		return null
	}

	const planTitle = tier.charAt(0).toUpperCase() + tier.slice(1)

	const handleNext = () => {
		if (!selectedFeature) {
			return
		}
		router.push(`/signup/account-setup?tier=${tier}&features=${selectedFeature}`)
	}

	const handleBack = () => {
		router.push("/signup/choose-plan")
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
					<FeatureSelectorHeader planTitle={planTitle} />

					<Flex direction="column" flex={1} align="center" justify="center" mt={32}>
						<FeatureSelector
							tier={tier}
							selectedFeature={selectedFeature}
							onSelectFeature={setSelectedFeature}
						/>
					</Flex>

					{/* Navigation buttons */}
					<Flex justify="center" gap={16} mt={24}>
						<Button
							onClick={handleBack}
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
							Back
						</Button>
						<Button
							onClick={handleNext}
							disabled={!selectedFeature}
							bg={selectedFeature ? "#0057ff" : "#d0d5dd"}
							rightSection={<FiArrowRight size={20} />}
							styles={{
								root: {
									fontWeight: 600,
									fontSize: 14,
									"&:hover": {
										backgroundColor: selectedFeature ? "#0047cc" : "#d0d5dd",
									},
								},
							}}
						>
							Next
						</Button>
					</Flex>
				</Flex>
			</Paper>
		</Box>
	)
}

export default function ChooseFeatures() {
	return (
		<Suspense
			fallback={
				<Box h="100%" py={24} px={120}>
					<Paper
						h="100%"
						radius={10}
						withBorder
						style={{ overflow: "hidden", backgroundColor: "white" }}
					>
						<Flex direction="column" h="100%" align="center" justify="center">
							<Text c="#475467">Loading...</Text>
						</Flex>
					</Paper>
				</Box>
			}
		>
			<ChooseFeaturesContent />
		</Suspense>
	)
}
