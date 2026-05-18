"use client"

import { Box, Flex, Image } from "@mantine/core"

interface AvatarHalfProps {
	children: React.ReactNode
}

/**
 * Layout component that displays children on left side and avatar image taking exactly 50% on right side
 */
export function AvatarHalf({ children }: AvatarHalfProps) {
	return (
		<Flex h="100%">
			<Flex w="50%" h="100%" direction="column" justify="center" px={76} py={32}>
				{children}
			</Flex>

			<Box w="50%" h="100%" pos="relative">
				<Image src="/Desktop/avatar.png" alt="Pelebel Character" w="100%" h="100%" fit="cover" />
			</Box>
		</Flex>
	)
}
