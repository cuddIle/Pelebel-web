"use client"

import { AppShell, Center, Text } from "@mantine/core"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { useSession } from "@/lib/auth-client"

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
	const { data: session, isPending } = useSession()
	const router = useRouter()

	useEffect(() => {
		if (!isPending && !session) {
			router.push("/signin")
		}
	}, [session, isPending, router])

	if (isPending) {
		return (
			<AppShell.Main h="100%">
				<Center h="100%">
					<Text>Loading...</Text>
				</Center>
			</AppShell.Main>
		)
	}

	if (!session) {
		return null
	}

	return <AppShell.Main h="100%">{children}</AppShell.Main>
}
