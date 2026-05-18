import "@mantine/core/styles.css"
import { ColorSchemeScript } from "@mantine/core"
import type { Metadata } from "next"
import { Providers } from "@/components/Providers"
import "./globals.css"

export const metadata: Metadata = {
	title: "Pelebel",
	description: "",
}

/**
 * Root layout with AppShell and Sidebar navigation
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<ColorSchemeScript />
			</head>
			<body>
				<Providers>{children}</Providers>
			</body>
		</html>
	)
}
