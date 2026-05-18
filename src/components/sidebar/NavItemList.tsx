"use client"

import { NavLink, Stack } from "@mantine/core"
import { usePathname } from "next/navigation"

import { navItems } from "./constants"

interface NavItemListProps {
	isEnterprise: boolean
}

/**
 * Renders the navigation items list filtered by enterprise status
 */
export function NavItemList({ isEnterprise }: NavItemListProps) {
	const pathname = usePathname()

	const filteredItems = navItems.filter((item) => {
		if (item.enterpriseOnly && !isEnterprise) return false
		if (item.nonEnterpriseOnly && isEnterprise) return false
		return true
	})

	return (
		<Stack mt={15} align="center">
			{filteredItems.map((item) => {
				const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
				return (
					<NavLink
						key={item.label}
						href={item.href}
						active={isActive}
						label={<item.icon size={24} />}
						styles={{
							root: {
								width: "auto",
								padding: "10px",
								borderRadius: 8,
							},
							label: {
								display: "flex",
								justifyContent: "center",
							},
						}}
					/>
				)
			})}
		</Stack>
	)
}
