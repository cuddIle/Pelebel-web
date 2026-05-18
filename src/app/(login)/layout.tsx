"use client"

import { Box, Paper } from "@mantine/core"

/**
 * Login layout with background image and Paper wrapper
 */
export default function LoginLayout({ children }: { children: React.ReactNode }) {
	return (
		<Box
			h="100%"
			py={24}
			px={120}
			style={{
				backgroundImage: "url(/Desktop/bg.png)",
				backgroundSize: "auto 100vh",
				backgroundPosition: "center",
				backgroundRepeat: "no-repeat",
			}}
		>
			<Paper h="100%" radius={10} withBorder style={{ overflow: "hidden" }}>
				{children}
			</Paper>
		</Box>
	)
}
