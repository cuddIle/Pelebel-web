"use client"

import { Badge, Box, Button, Flex, Paper, Stack, Text } from "@mantine/core"
import { FiCheck } from "react-icons/fi"
import type { FeatureTierConfig } from "@/types"

interface FeatureTierCardProps {
	config: FeatureTierConfig
	price: string
	selected: boolean
	onClick: () => void
}

export function FeatureTierCard({ config, price, selected, onClick }: FeatureTierCardProps) {
	return (
		<Paper
			p={{ base: 24, sm: 28, md: 32 }}
			radius={16}
			withBorder
			h="100%"
			onClick={onClick}
			style={{
				position: "relative",
				borderColor: selected ? "#0057ff" : "#eaecf0",
				borderWidth: selected ? 2 : 1,
				backgroundColor: selected ? "#f0f7ff" : "white",
				boxShadow:
					"0px 12px 16px -4px rgba(16, 24, 40, 0.08), 0px 4px 6px -2px rgba(16, 24, 40, 0.03)",
				transition: "all 0.2s ease",
				display: "flex",
				flexDirection: "column",
				cursor: "pointer",
			}}
			styles={{
				root: {
					"&:hover": {
						transform: "translateY(-4px)",
						boxShadow:
							"0px 20px 24px -4px rgba(16, 24, 40, 0.12), 0px 8px 8px -4px rgba(16, 24, 40, 0.04)",
					},
				},
			}}
		>
			{/* Recommended Badge */}
			{config.recommended && (
				<Badge
					style={{
						position: "absolute",
						top: 16,
						right: 16,
						backgroundColor: "#0057ff",
						color: "white",
						fontSize: 10,
						fontWeight: 600,
						padding: "4px 10px",
						borderRadius: 4,
						textTransform: "uppercase",
						letterSpacing: "0.5px",
					}}
				>
					Recommended
				</Badge>
			)}

			<Stack gap={24} align="center" w="100%" h="100%">
				{/* Title */}
				<Text size="xl" fw={600} c="#101828" ta="center" mt={-8} style={{ lineHeight: "30px" }}>
					{config.title}
				</Text>

				{/* Price */}
				<Box w="100%">
					{config.subtitle && (
						<Text size="sm" c="#475467" fw={500} mb={4} ta="center" style={{ lineHeight: "20px" }}>
							{config.subtitle}
						</Text>
					)}
					<Text
						size="36px"
						fw={700}
						c="#101828"
						ta="center"
						style={{
							lineHeight: "44px",
							letterSpacing: "-0.72px",
							fontSize: "clamp(28px, 4vw, 36px)",
						}}
					>
						{price}
					</Text>
				</Box>

				{/* Points List */}
				<Stack gap={12} w="100%" mt={8} style={{ flex: 1 }}>
					{config.points.map((point) => (
						<Flex key={point} gap={12} align="flex-start">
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
								<FiCheck size={14} color="white" />
							</Box>
							<Text size="sm" c="#475467" style={{ lineHeight: "20px", flex: 1 }}>
								{point}
							</Text>
						</Flex>
					))}
				</Stack>

				{/* CTA Button */}
				<Button
					fullWidth
					size="md"
					bg="#0057ff"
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
					{config.buttonText}
				</Button>
			</Stack>
		</Paper>
	)
}
