"use client"

import { Badge, Box, Button, Flex, Image, List, Paper, Stack, Text } from "@mantine/core"
import { FiArrowRight } from "react-icons/fi"
import type { PlanSizeConfig } from "@/types"

interface PlanSizeCardProps {
	config: PlanSizeConfig
	selected?: boolean
	onSelect?: () => void
	onContinue: () => void
	isEnterprise?: boolean
}

export function PlanSizeCard({
	config,
	selected: _selected = false,
	onSelect: _onSelect,
	onContinue,
	isEnterprise = false,
}: PlanSizeCardProps) {
	return (
		<Paper
			p={20}
			radius={16}
			withBorder
			h="100%"
			style={{
				position: "relative",
				borderColor: "#eaecf0",
				backgroundColor: "white",
				boxShadow:
					"0px 12px 16px -4px rgba(16, 24, 40, 0.08), 0px 4px 6px -2px rgba(16, 24, 40, 0.03)",
				transition: "transform 0.2s ease, box-shadow 0.2s ease",
				display: "flex",
				flexDirection: "column",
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
			{/* Badge */}
			{config.badge && (
				<Badge
					style={{
						position: "absolute",
						top: 12,
						right: 12,
						backgroundColor: "#16a34a",
						color: "white",
						fontSize: 10,
						fontWeight: 600,
						padding: "4px 8px",
						borderRadius: 4,
						textTransform: "uppercase",
						letterSpacing: "0.5px",
					}}
				>
					{config.badge}
				</Badge>
			)}

			<Flex direction="column" h="100%" gap={16}>
				{/* Image */}
				<Box
					w={64}
					h={64}
					mx="auto"
					style={{
						borderRadius: "50%",
						overflow: "hidden",
						border: "1px solid rgba(0, 0, 0, 0.08)",
					}}
				>
					<Image src={config.image} alt={config.title} w={64} h={64} fit="cover" />
				</Box>

				{/* Title & Subtitle */}
				<Stack gap={4} align="center">
					<Text size="lg" fw={600} c="#101828" ta="center">
						{config.title}
					</Text>
					<Text size="sm" c="#0057ff" fw={500} ta="center">
						{config.subtitle}
					</Text>
				</Stack>

				{/* Use Cases */}
				<List
					spacing={6}
					size="sm"
					c="#475467"
					style={{ flex: 1 }}
					styles={{
						itemWrapper: {
							display: "flex",
							alignItems: "flex-start",
						},
						itemIcon: {
							marginTop: 6,
						},
					}}
					icon={
						<Box
							w={4}
							h={4}
							style={{
								borderRadius: "50%",
								backgroundColor: "#d0d5dd",
							}}
						/>
					}
				>
					{config.useCases.map((useCase) => (
						<List.Item key={useCase}>{useCase}</List.Item>
					))}
				</List>

				{/* CTA Button */}
				<Button
					fullWidth
					variant={isEnterprise ? "outline" : "filled"}
					color={isEnterprise ? "gray" : undefined}
					bg={isEnterprise ? undefined : "#0057ff"}
					rightSection={!isEnterprise && <FiArrowRight size={16} />}
					onClick={onContinue}
					styles={{
						root: {
							fontWeight: 600,
							fontSize: 14,
							borderColor: isEnterprise ? "#d0d5dd" : undefined,
							color: isEnterprise ? "#344054" : undefined,
							"&:hover": {
								backgroundColor: isEnterprise ? "#f9fafb" : "#0047cc",
							},
						},
					}}
				>
					{isEnterprise ? "Contact Sales" : "Continue"}
				</Button>
			</Flex>
		</Paper>
	)
}
