"use client"

import { Box, Button, Flex, Paper } from "@mantine/core"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FiArrowLeft } from "react-icons/fi"
import { PlanSelector, PlanSelectorHeader } from "@/components/plans/PlanSelector"
import type { PlanSize } from "@/types"

export default function ChoosePlan() {
	const router = useRouter()

	const handleSelectPlan = (planId: PlanSize) => {
		if (planId === "enterprise") {
			router.push("/signup/contact-sales")
		} else {
			router.push(`/signup/choose-features?tier=${planId}`)
		}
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
					<PlanSelectorHeader />

					<Flex direction="column" flex={1} align="center" justify="center" mt={32}>
						<PlanSelector onSelectPlan={handleSelectPlan} />
					</Flex>

					{/* Navigation buttons */}
					<Flex justify="center" gap={16} mt={24}>
						<Button
							component={Link}
							href="/signup"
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
					</Flex>
				</Flex>
			</Paper>
		</Box>
	)
}
