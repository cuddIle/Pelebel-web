import { FiBarChart2, FiBook, FiGrid, FiHome, FiInfo, FiUser } from "react-icons/fi"

/** Navigation item configuration for sidebar links */
export type NavItem = {
	icon: typeof FiBarChart2
	label: string
	href: string
	enterpriseOnly?: boolean
	nonEnterpriseOnly?: boolean
}

/** Sidebar navigation items with enterprise visibility rules */
export const navItems: NavItem[] = [
	{
		icon: FiHome,
		label: "Students",
		href: "/students",
		nonEnterpriseOnly: true,
	},
	{ icon: FiBarChart2, label: "Statistics", href: "/statistics" },
	{
		icon: FiGrid,
		label: "School View",
		href: "/school-view",
		enterpriseOnly: true,
	},
	{
		icon: FiBook,
		label: "Class View",
		href: "/class-view",
		enterpriseOnly: true,
	},
	{ icon: FiUser, label: "Profile", href: "/profile" },
	{ icon: FiInfo, label: "Info", href: "/info" },
]
