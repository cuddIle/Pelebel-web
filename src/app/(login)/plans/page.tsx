"use client"

import { Flex } from "@mantine/core"
import { useRouter } from "next/navigation"
import { PlanSelector, PlanSelectorHeader } from "@/components/plans/PlanSelector"
import type { PlanSize } from "@/types"

export default function PlansPage() {
	const router = useRouter()

	const handleSelectPlan = (planId: PlanSize) => {
		if (planId === "enterprise") {
			router.push("/plans/contact-sales")
		} else {
			router.push(`/plans/features?tier=${planId}`)
		}
	}

	return (
		<Flex
			direction="column"
			h="100%"
			px={{ base: 16, sm: 32, md: 56, lg: 76 }}
			py={{ base: 24, sm: 32 }}
		>
			<PlanSelectorHeader />

			<Flex direction="column" flex={1} align="center" justify="center" mt={32}>
				<PlanSelector onSelectPlan={handleSelectPlan} showSignInLink />
			</Flex>
		</Flex>
	)
}
