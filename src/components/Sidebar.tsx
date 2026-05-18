"use client"

import { Avatar, Button, Menu, Stack } from "@mantine/core"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { FiLogOut, FiUser } from "react-icons/fi"

import { signOut, useSession } from "@/lib/auth-client"
import { NavItemList } from "./sidebar/NavItemList"

const languages = [
	{ key: "usa", flag: "/Desktop/usa-flag.svg", label: "English" },
	{ key: "israel", flag: "/Desktop/israel-flag.png", label: "עברית" },
] as const

type Language = (typeof languages)[number]["key"]

interface SidebarProps {
	isEnterprise?: boolean
}

/**
 * Sidebar navigation component with language selector and logout
 */
export function Sidebar({ isEnterprise = false }: SidebarProps) {
	const [selectedLanguage, setSelectedLanguage] = useState<Language>("usa")
	const [isLoggingOut, setIsLoggingOut] = useState(false)
	const router = useRouter()
	const { data: session } = useSession()

	const userImage = session?.user?.image

	const handleSignOut = async () => {
		setIsLoggingOut(true)
		await signOut({
			fetchOptions: {
				onSuccess: () => {
					router.push("/signin")
					router.refresh()
				},
				onError: () => {
					setIsLoggingOut(false)
				},
			},
		})
	}

	const currentFlag = languages.find((l) => l.key === selectedLanguage)?.flag

	return (
		<Stack h="100%" justify="space-between" align="center">
			<NavItemList isEnterprise={isEnterprise} />

			<Stack mb={30} gap={0} align="center">
				<Avatar
					src={userImage}
					alt="Profile"
					radius="xl"
					size={40}
					style={{ cursor: "pointer", marginBottom: 10 }}
					onClick={() => router.push("/profile")}
				>
					<FiUser size={20} />
				</Avatar>

				<Menu position="right" offset={10}>
					<Menu.Target>
						<Button
							variant="subtle"
							color="gray"
							styles={{
								root: {
									height: "auto",
									padding: "10px",
									borderRadius: 8,
								},
							}}
						>
							<Image
								src={currentFlag ?? ""}
								alt="language"
								width={20}
								height={20}
								style={{ objectFit: "contain" }}
							/>
						</Button>
					</Menu.Target>
					<Menu.Dropdown>
						{languages.map((lang) => (
							<Menu.Item
								key={lang.key}
								leftSection={
									<Image
										src={lang.flag}
										alt={lang.label}
										width={20}
										height={20}
										style={{ objectFit: "contain" }}
									/>
								}
								onClick={() => setSelectedLanguage(lang.key)}
								bg={selectedLanguage === lang.key ? "gray.2" : undefined}
							>
								{lang.label}
							</Menu.Item>
						))}
					</Menu.Dropdown>
				</Menu>

				<Button
					onClick={handleSignOut}
					loading={isLoggingOut}
					disabled={isLoggingOut}
					variant="subtle"
					color="gray"
					styles={{
						root: { height: "auto", padding: "10px", borderRadius: 8 },
					}}
				>
					<FiLogOut size={24} />
				</Button>
			</Stack>
		</Stack>
	)
}
