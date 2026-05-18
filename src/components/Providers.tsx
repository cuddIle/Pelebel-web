"use client"

import { AppShell, MantineProvider } from "@mantine/core"
import { Notifications } from "@mantine/notifications"
import { Sidebar } from "./Sidebar"

import "@mantine/notifications/styles.css"

interface ProvidersProps {
	children: React.ReactNode
}

/**
 * Client-side providers wrapper with MantineProvider and AppShell
 */
export function Providers({ children }: ProvidersProps) {
	return (
		<MantineProvider>
			<Notifications position="top-right" />
			<AppShell navbar={{ width: 60, breakpoint: "sm" }} h="100vh">
				<AppShell.Navbar bg="white" withBorder={true}>
					<Sidebar />
				</AppShell.Navbar>
				<AppShell.Main h="100%">{children}</AppShell.Main>
			</AppShell>
		</MantineProvider>
	)
}
