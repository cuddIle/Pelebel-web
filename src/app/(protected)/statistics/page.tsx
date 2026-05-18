"use client"

import {
	Avatar,
	Badge,
	Box,
	Button,
	Flex,
	Group,
	Loader,
	Progress,
	SegmentedControl,
	Select,
	SimpleGrid,
	Stack,
	Text,
	Title,
} from "@mantine/core"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import {
	FiActivity,
	FiArrowRight,
	FiCalendar,
	FiCheck,
	FiClock,
	FiMusic,
	FiStar,
	FiUser,
	FiZap,
} from "react-icons/fi"
import {
	Bar,
	BarChart,
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts"
import type { ProgressCategory, StudentData } from "@/types"

const timeSpentData = [
	{ day: "Tue", letters: 15, wordBuilding: 20, storyTime: 10 },
	{ day: "Wed", letters: 25, wordBuilding: 15, storyTime: 8 },
	{ day: "Thu", letters: 10, wordBuilding: 25, storyTime: 15 },
	{ day: "Fri", letters: 30, wordBuilding: 10, storyTime: 12 },
	{ day: "Sat", letters: 20, wordBuilding: 15, storyTime: 18 },
	{ day: "Sun", letters: 15, wordBuilding: 20, storyTime: 10 },
]

const emptyTimeSpentData = [
	{ day: "Tue", letters: 0, wordBuilding: 0, storyTime: 0 },
	{ day: "Wed", letters: 0, wordBuilding: 0, storyTime: 0 },
	{ day: "Thu", letters: 0, wordBuilding: 0, storyTime: 0 },
	{ day: "Fri", letters: 0, wordBuilding: 0, storyTime: 0 },
	{ day: "Sat", letters: 0, wordBuilding: 0, storyTime: 0 },
	{ day: "Sun", letters: 0, wordBuilding: 0, storyTime: 0 },
]

const monthlyPerformanceData = [
	{ month: "Jan", value: 45 },
	{ month: "Feb", value: 52 },
	{ month: "Mar", value: 58 },
	{ month: "Apr", value: 65 },
	{ month: "May", value: 72 },
	{ month: "Jun", value: 78 },
	{ month: "Jul", value: 75 },
]

const emptyMonthlyPerformanceData = [
	{ month: "Jan", value: 0 },
	{ month: "Feb", value: 0 },
	{ month: "Mar", value: 0 },
	{ month: "Apr", value: 0 },
	{ month: "May", value: 0 },
	{ month: "Jun", value: 0 },
	{ month: "Jul", value: 0 },
]

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const streakDays = [true, true, true, true, true, false, false]
const emptyStreakDays = [false, false, false, false, false, false, false]

const lettersLearned = [
	{ letter: "A", stars: 3, mastered: true },
	{ letter: "B", stars: 3, mastered: true },
	{ letter: "C", stars: 2, mastered: true },
	{ letter: "D", stars: 1, mastered: true },
	{ letter: "E", stars: 0, mastered: false },
]

const emptyLettersLearned = [
	{ letter: "A", stars: 0, mastered: false },
	{ letter: "B", stars: 0, mastered: false },
	{ letter: "C", stars: 0, mastered: false },
	{ letter: "D", stars: 0, mastered: false },
	{ letter: "E", stars: 0, mastered: false },
]

const progressCategories: ProgressCategory[] = [
	{
		id: "letters",
		title: "Letters",
		completed: 4,
		total: 22,
		status: "Completed",
		progress: 4,
		color: "#0057FF",
	},
	{
		id: "movement",
		title: "Movement",
		completed: 2,
		total: 8,
		status: "Not Started",
		progress: 1,
		color: "#7C3AED",
	},
	{
		id: "sounds",
		title: "Sounds",
		completed: 6,
		total: 15,
		status: "In Progress",
		progress: 40,
		color: "#F59E0B",
	},
]

const emptyProgressCategories: ProgressCategory[] = [
	{
		id: "letters",
		title: "Letters",
		completed: 0,
		total: 22,
		status: "Not Started",
		progress: 0,
		color: "#0057FF",
	},
	{
		id: "movement",
		title: "Movement",
		completed: 0,
		total: 8,
		status: "Not Started",
		progress: 0,
		color: "#7C3AED",
	},
	{
		id: "sounds",
		title: "Sounds",
		completed: 0,
		total: 15,
		status: "Not Started",
		progress: 0,
		color: "#F59E0B",
	},
]

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: large dashboard page with multiple data views
export default function StatisticsPage() {
	const router = useRouter()
	const searchParams = useSearchParams()
	const studentIdFromUrl = searchParams.get("student")

	const [timePeriod, setTimePeriod] = useState("Weekly")
	const [students, setStudents] = useState<StudentData[]>([])
	const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: data fetching with multiple validation paths
		async function fetchStudents() {
			try {
				const response = await fetch("/api/students")
				if (!response.ok) {
					throw new Error("Failed to fetch students")
				}
				const data = await response.json()
				setStudents(data)

				if (studentIdFromUrl && data.length > 0) {
					const student = data.find((s: StudentData) => s.id === studentIdFromUrl)
					if (student) {
						setSelectedStudent(student)
					}
				}
			} catch (err) {
				setError(err instanceof Error ? err.message : "An error occurred")
			} finally {
				setLoading(false)
			}
		}

		fetchStudents()
	}, [studentIdFromUrl])

	const handleStudentChange = (studentId: string | null) => {
		if (!studentId) {
			setSelectedStudent(null)
			router.push("/statistics")
			return
		}
		const student = students.find((s) => s.id === studentId)
		if (student) {
			setSelectedStudent(student)
			router.push(`/statistics?student=${studentId}`)
		}
	}

	if (loading) {
		return (
			<Stack align="center" justify="center" h="100%">
				<Loader size="lg" />
				<Text c="#475467">Loading...</Text>
			</Stack>
		)
	}

	if (error) {
		return (
			<Stack align="center" justify="center" h="100%">
				<Text c="red">{error}</Text>
			</Stack>
		)
	}

	const hasStudent = selectedStudent !== null
	const currentTimeSpentData = hasStudent ? timeSpentData : emptyTimeSpentData
	const currentMonthlyData = hasStudent ? monthlyPerformanceData : emptyMonthlyPerformanceData
	const currentStreakDays = hasStudent ? streakDays : emptyStreakDays
	const currentLettersLearned = hasStudent ? lettersLearned : emptyLettersLearned
	const currentProgressCategories = hasStudent ? progressCategories : emptyProgressCategories

	return (
		<Stack gap={24} p={32} h="100%">
			<Flex justify="space-between" align="center">
				<Box>
					<Title order={1} size={24} fw={600} c="#101828">
						Learning Progress
					</Title>
					<Text size="sm" c="#475467" mt={4}>
						Adaptive Multisensory Learning Platform
					</Text>
				</Box>
				<Group gap={12}>
					<Select
						value={selectedStudent?.id ?? null}
						onChange={handleStudentChange}
						data={students.map((s) => ({ value: s.id, label: s.name }))}
						placeholder="Select a student"
						clearable
						searchable
						w={250}
						styles={{
							input: {
								borderColor: "#d0d5dd",
							},
						}}
					/>
				</Group>
			</Flex>

			<Flex gap={24} style={{ flex: 1, minHeight: 0 }}>
				{/* Left Sidebar - Student Profile */}
				<Box
					w={280}
					p={24}
					style={{
						background: "#fff",
						borderRadius: 12,
						border: "1px solid #EAECF0",
						flexShrink: 0,
					}}
				>
					<Stack align="center" gap={16}>
						{hasStudent ? (
							<>
								<Avatar
									src={selectedStudent.image}
									size={100}
									radius="xl"
									style={{ border: "3px solid #0057FF" }}
								>
									{selectedStudent.name.charAt(0)}
								</Avatar>
								<Box ta="center">
									<Text fw={600} size="lg" c="#101828">
										{selectedStudent.name}
									</Text>
									<Text size="sm" c="#475467">
										@{selectedStudent.username}
									</Text>
								</Box>
							</>
						) : (
							<>
								<Box
									w={100}
									h={100}
									style={{
										borderRadius: "50%",
										border: "3px dashed #D0D5DD",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										background: "#F9FAFB",
									}}
								>
									<FiUser size={40} color="#D0D5DD" />
								</Box>
								<Box ta="center">
									<Text fw={600} size="lg" c="#667085">
										No Student Selected
									</Text>
									<Text size="sm" c="#475467">
										Select a student to view stats
									</Text>
								</Box>
							</>
						)}

						{/* Student Info */}
						<Box
							w="100%"
							p={12}
							style={{
								background: "#F9FAFB",
								borderRadius: 8,
								border: "1px solid #EAECF0",
							}}
						>
							<Group gap={8} mt={8}>
								<Badge size="sm" color={hasStudent ? "blue" : "gray"} variant="light" radius="sm">
									{hasStudent ? "Reading Focus" : "No Focus"}
								</Badge>
								<Badge size="sm" color={hasStudent ? "green" : "gray"} variant="light" radius="sm">
									{hasStudent ? "Active" : "Inactive"}
								</Badge>
							</Group>
						</Box>

						{/* Focus & Attention */}
						<Box w="100%">
							<Flex justify="space-between" align="center" mb={8}>
								<Text size="sm" c="#101828" fw={500}>
									Focus & Attention
								</Text>
								<Text size="sm" c={hasStudent ? "#22C55E" : "#667085"} fw={500}>
									{hasStudent ? "+50%" : "--"}
								</Text>
							</Flex>
							<Progress
								value={hasStudent ? 50 : 0}
								color={hasStudent ? "#22C55E" : "#E5E7EB"}
								size="sm"
								radius="xl"
							/>
						</Box>

						{/* Stats Row */}
						<SimpleGrid cols={3} spacing={8} w="100%">
							<Box ta="center" p={12} style={{ background: "#FEF3F2", borderRadius: 8 }}>
								<Box
									mx="auto"
									mb={8}
									w={32}
									h={32}
									style={{
										background: "#FEE4E2",
										borderRadius: "50%",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<FiZap color="#F04438" size={16} />
								</Box>
								<Text fw={600} size="lg" c="#101828">
									{hasStudent ? "12" : "--"}
								</Text>
								<Text size="xs" c="#475467">
									Day Streak
								</Text>
							</Box>
							<Box ta="center" p={12} style={{ background: "#ECFDF3", borderRadius: 8 }}>
								<Box
									mx="auto"
									mb={8}
									w={32}
									h={32}
									style={{
										background: "#D1FADF",
										borderRadius: "50%",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<FiCalendar color="#12B76A" size={16} />
								</Box>
								<Text fw={600} size="lg" c="#101828">
									{hasStudent ? "Today" : "--"}
								</Text>
								<Text size="xs" c="#475467">
									Last Session
								</Text>
							</Box>
							<Box ta="center" p={12} style={{ background: "#EFF8FF", borderRadius: 8 }}>
								<Box
									mx="auto"
									mb={8}
									w={32}
									h={32}
									style={{
										background: "#D1E9FF",
										borderRadius: "50%",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<FiClock color="#2E90FA" size={16} />
								</Box>
								<Text fw={600} size="lg" c="#101828">
									{hasStudent ? "2.5h" : "--"}
								</Text>
								<Text size="xs" c="#475467">
									Total Time
								</Text>
							</Box>
						</SimpleGrid>

						<Button
							variant="subtle"
							color="blue"
							rightSection={<FiArrowRight size={16} />}
							styles={{ root: { padding: 0 } }}
							disabled={!hasStudent}
						>
							View Details
						</Button>
					</Stack>
				</Box>

				{/* Main Content */}
				<Box style={{ flex: 1, minWidth: 0 }}>
					<Stack gap={24} h="100%">
						{/* Header */}
						<Flex justify="space-between" align="center">
							<Box>
								<Title order={2} size={20} fw={600} c="#101828">
									Overview of Learning Progress
								</Title>
								<Text size="sm" c="#475467" mt={4}>
									{hasStudent
										? "Snapshot: Your Child's Learning Progress & Achievements"
										: "Select a student to view their learning progress"}
								</Text>
							</Box>
							<SegmentedControl
								value={timePeriod}
								onChange={setTimePeriod}
								data={["Monthly", "Weekly", "Daily"]}
								radius={8}
								disabled={!hasStudent}
								styles={{
									root: {
										background: "#F9FAFB",
										border: "1px solid #EAECF0",
									},
									indicator: {
										background: "#0057FF",
									},
									label: {
										color: "#344054",
										"&[data-active]": {
											color: "#fff",
										},
									},
								}}
							/>
						</Flex>

						{/* Charts Row */}
						<Flex gap={24}>
							{/* Time Spent Learning Chart */}
							<Box
								p={20}
								style={{
									flex: 1,
									background: "#fff",
									borderRadius: 12,
									border: "1px solid #EAECF0",
								}}
							>
								<Text fw={600} size="md" c="#101828" mb={16}>
									Time Spent Learning
								</Text>
								<Box h={200}>
									<ResponsiveContainer width="100%" height="100%">
										<BarChart data={currentTimeSpentData}>
											<CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
											<XAxis
												dataKey="day"
												tick={{ fill: "#667085", fontSize: 12 }}
												axisLine={{ stroke: "#EAECF0" }}
											/>
											<YAxis
												tick={{ fill: "#667085", fontSize: 12 }}
												axisLine={{ stroke: "#EAECF0" }}
											/>
											<Tooltip />
											<Bar
												dataKey="letters"
												stackId="a"
												fill={hasStudent ? "#0057FF" : "#E5E7EB"}
												radius={[0, 0, 0, 0]}
											/>
											<Bar
												dataKey="wordBuilding"
												stackId="a"
												fill={hasStudent ? "#F59E0B" : "#E5E7EB"}
												radius={[0, 0, 0, 0]}
											/>
											<Bar
												dataKey="storyTime"
												stackId="a"
												fill={hasStudent ? "#22C55E" : "#E5E7EB"}
												radius={[4, 4, 0, 0]}
											/>
										</BarChart>
									</ResponsiveContainer>
								</Box>
								<Group gap={16} mt={12} justify="center">
									<Group gap={6}>
										<Box
											w={10}
											h={10}
											style={{
												borderRadius: "50%",
												background: hasStudent ? "#0057FF" : "#E5E7EB",
											}}
										/>
										<Text size="xs" c="#667085">
											Letter Activities
										</Text>
									</Group>
									<Group gap={6}>
										<Box
											w={10}
											h={10}
											style={{
												borderRadius: "50%",
												background: hasStudent ? "#F59E0B" : "#E5E7EB",
											}}
										/>
										<Text size="xs" c="#667085">
											Word Building
										</Text>
									</Group>
									<Group gap={6}>
										<Box
											w={10}
											h={10}
											style={{
												borderRadius: "50%",
												background: hasStudent ? "#22C55E" : "#E5E7EB",
											}}
										/>
										<Text size="xs" c="#667085">
											Story Time
										</Text>
									</Group>
								</Group>
							</Box>

							{/* Monthly Performance Chart */}
							<Box
								p={20}
								style={{
									flex: 1,
									background: "#fff",
									borderRadius: 12,
									border: "1px solid #EAECF0",
								}}
							>
								<Text fw={600} size="md" c="#101828" mb={16}>
									Monthly performance
								</Text>
								<Box h={200}>
									<ResponsiveContainer width="100%" height="100%">
										<LineChart data={currentMonthlyData}>
											<CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
											<XAxis
												dataKey="month"
												tick={{ fill: "#667085", fontSize: 12 }}
												axisLine={{ stroke: "#EAECF0" }}
											/>
											<YAxis
												domain={[0, 100]}
												tick={{ fill: "#667085", fontSize: 12 }}
												axisLine={{ stroke: "#EAECF0" }}
											/>
											<Tooltip />
											<Line
												type="monotone"
												dataKey="value"
												stroke={hasStudent ? "#0057FF" : "#E5E7EB"}
												strokeWidth={2}
												dot={{ fill: hasStudent ? "#0057FF" : "#E5E7EB", strokeWidth: 2, r: 4 }}
											/>
										</LineChart>
									</ResponsiveContainer>
								</Box>
								<Group gap={24} mt={12} justify="center">
									<Box ta="center">
										<Text size="xs" c="#667085">
											Accuracy
										</Text>
										<Text fw={600} size="lg" c={hasStudent ? "#0057FF" : "#667085"}>
											{hasStudent ? "78%" : "--"}
										</Text>
									</Box>
									<Box ta="center">
										<Text size="xs" c="#667085">
											Completion Rate
										</Text>
										<Text fw={600} size="lg" c={hasStudent ? "#22C55E" : "#667085"}>
											{hasStudent ? "92%" : "--"}
										</Text>
									</Box>
									<Box ta="center">
										<Text size="xs" c="#667085">
											Avg. Time
										</Text>
										<Text fw={600} size="lg" c={hasStudent ? "#F59E0B" : "#667085"}>
											{hasStudent ? "15 min" : "--"}
										</Text>
									</Box>
								</Group>
							</Box>
						</Flex>

						{/* Learning Streak & Letters Learned Row */}
						<Flex gap={24}>
							{/* Learning Streak */}
							<Box
								p={20}
								style={{
									flex: 1,
									background: "#fff",
									borderRadius: 12,
									border: "1px solid #EAECF0",
								}}
							>
								<Flex justify="space-between" align="center" mb={16}>
									<Text fw={600} size="md" c="#101828">
										Learning Streak
									</Text>
									<Group gap={4}>
										<FiZap color={hasStudent ? "#F59E0B" : "#D0D5DD"} size={16} />
										<Text size="sm" fw={500} c="#101828">
											{hasStudent ? "5 days" : "0 days"}
										</Text>
									</Group>
								</Flex>
								<Flex justify="space-between" gap={8}>
									{weekDays.map((day, index) => (
										<Box key={day} ta="center">
											<Box
												w={40}
												h={40}
												mb={8}
												style={{
													borderRadius: "50%",
													background: currentStreakDays[index] ? "#22C55E" : "#F3F4F6",
													border: currentStreakDays[index] ? "none" : "2px dashed #D1D5DB",
													display: "flex",
													alignItems: "center",
													justifyContent: "center",
												}}
											>
												{currentStreakDays[index] && <FiCheck color="#fff" size={20} />}
											</Box>
											<Text size="xs" c="#667085">
												{day}
											</Text>
										</Box>
									))}
								</Flex>
								<Text size="sm" c="#667085" ta="center" mt={16}>
									{hasStudent
										? "Keep going to earn special rewards!"
										: "Select a student to track their streak"}
								</Text>
							</Box>

							{/* Letters You've Learned */}
							<Box
								p={20}
								style={{
									flex: 1,
									background: "#fff",
									borderRadius: 12,
									border: "1px solid #EAECF0",
								}}
							>
								<Flex justify="space-between" align="center" mb={16}>
									<Text fw={600} size="md" c="#101828">
										Letters You&apos;ve Learned
									</Text>
									<Group gap={4}>
										<FiStar
											color={hasStudent ? "#F59E0B" : "#D0D5DD"}
											fill={hasStudent ? "#F59E0B" : "none"}
											size={16}
										/>
										<Text size="sm" fw={500} c="#101828">
											{hasStudent ? "4 Stars" : "0 Stars"}
										</Text>
									</Group>
								</Flex>
								<Flex justify="center" gap={12}>
									{currentLettersLearned.map((item) => (
										<Box key={item.letter} ta="center">
											<Box
												w={48}
												h={48}
												mb={8}
												style={{
													borderRadius: 8,
													background: item.mastered ? "#F0F9FF" : "#F9FAFB",
													border: `2px solid ${item.mastered ? "#0057FF" : "#E5E7EB"}`,
													display: "flex",
													alignItems: "center",
													justifyContent: "center",
												}}
											>
												<Text fw={600} size="lg" c={item.mastered ? "#0057FF" : "#9CA3AF"}>
													{item.letter}
												</Text>
											</Box>
											<Group gap={2} justify="center">
												{[1, 2, 3].map((starNum) => (
													<FiStar
														key={`${item.letter}-star-${starNum}`}
														size={12}
														color={starNum <= item.stars ? "#F59E0B" : "#E5E7EB"}
														fill={starNum <= item.stars ? "#F59E0B" : "none"}
													/>
												))}
											</Group>
										</Box>
									))}
								</Flex>
							</Box>
						</Flex>

						{/* Progress Categories */}
						<Box>
							<Text fw={600} size="md" c="#101828" mb={16}>
								Learning Progress
							</Text>
							<SimpleGrid cols={3} spacing={16}>
								{/* biome-ignore lint/complexity/noExcessiveCognitiveComplexity: nested rendering with conditional styling */}
								{currentProgressCategories.map((category) => (
									<Box
										key={category.id}
										p={20}
										style={{
											background: "#fff",
											borderRadius: 12,
											border: "1px solid #EAECF0",
										}}
									>
										<Flex justify="space-between" align="flex-start" mb={12}>
											<Group gap={12}>
												<Box
													w={40}
													h={40}
													style={{
														borderRadius: 8,
														background: hasStudent
															? category.id === "letters"
																? "#EFF6FF"
																: category.id === "movement"
																	? "#F3E8FF"
																	: "#FEF3C7"
															: "#F9FAFB",
														display: "flex",
														alignItems: "center",
														justifyContent: "center",
													}}
												>
													{category.id === "letters" && (
														<Text size="lg" fw={600} c={hasStudent ? "#0057FF" : "#D0D5DD"}>
															A
														</Text>
													)}
													{category.id === "movement" && (
														<FiActivity size={20} color={hasStudent ? "#7C3AED" : "#D0D5DD"} />
													)}
													{category.id === "sounds" && (
														<FiMusic size={20} color={hasStudent ? "#F59E0B" : "#D0D5DD"} />
													)}
												</Box>
												<Box>
													<Text fw={600} c="#101828">
														{category.title}
													</Text>
													<Text size="xs" c="#667085">
														{category.completed} of {category.total} completed
													</Text>
												</Box>
											</Group>
											<Badge
												size="sm"
												color={
													category.status === "Completed"
														? "green"
														: category.status === "In Progress"
															? "orange"
															: "gray"
												}
												variant="light"
											>
												{category.status}
											</Badge>
										</Flex>
										<Progress
											value={(category.completed / category.total) * 100}
											color={hasStudent ? category.color : "#E5E7EB"}
											size="sm"
											radius="xl"
											mb={12}
										/>
										<Flex justify="flex-end" align="center">
											<Group gap={4}>
												<Text size="xs" c="#667085">
													{category.progress}%
												</Text>
											</Group>
										</Flex>
									</Box>
								))}
							</SimpleGrid>
						</Box>
					</Stack>
				</Box>
			</Flex>
		</Stack>
	)
}
