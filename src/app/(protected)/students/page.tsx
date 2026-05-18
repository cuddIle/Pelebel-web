"use client"

import {
	Autocomplete,
	Box,
	Button,
	Flex,
	Group,
	Loader,
	Pagination,
	Stack,
	Text,
	Title,
} from "@mantine/core"
import { useDisclosure, useListState } from "@mantine/hooks"
import { notifications } from "@mantine/notifications"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { FiKey, FiPlus, FiSearch, FiTrash2, FiUpload } from "react-icons/fi"
import { GeneratedCodesModal } from "@/components/students/GeneratedCodesModal"
import { ImportStudentsModal } from "@/components/students/ImportStudentsModal"
import { StudentModal } from "@/components/students/StudentModal"
import { StudentsTable } from "@/components/students/StudentsTable"
import type { GeneratedCode, Student, StudentFormData } from "@/types"

const PAGE_SIZE = 12

export default function StudentsPage() {
	const router = useRouter()
	const [loading, setLoading] = useState(true)

	const [students, setStudents] = useState<Student[]>([])
	const [selectedStudents, selectedStudentsHandlers] = useListState<string>([])

	const [searchQuery, setSearchQuery] = useState("")
	const [currentPage, setCurrentPage] = useState(1)

	const [editStudentModalOpened, { open: openEditStudentModal, close: closeEditStudentModal }] =
		useDisclosure(false)
	const [editingStudent, setEditingStudent] = useState<StudentFormData | null>(null)
	const [importModalOpened, { open: openImportModal, close: closeImportModal }] =
		useDisclosure(false)

	const [generatingCodes, setGeneratingCodes] = useState(false)
	const [generatedCodes, setGeneratedCodes] = useState<GeneratedCode[]>([])
	const [codesModalOpened, { open: openCodesModal, close: closeCodesModal }] = useDisclosure(false)

	const fetchStudents = useCallback(async () => {
		setLoading(true)
		const response = await fetch("/api/students")
		const data = await response.json()
		setStudents(data)
		setLoading(false)
	}, [])

	useEffect(() => {
		fetchStudents()
	}, [fetchStudents])

	const studentNames = Array.from(new Set(students.map((s) => s.name))).sort()

	const filteredStudents = students.filter((student) => {
		if (!searchQuery) {
			return true
		}

		const query = searchQuery.toLowerCase()
		return (
			student.name.toLowerCase().includes(query) ||
			student.username.toLowerCase().includes(query) ||
			student.id.toLowerCase().includes(query)
		)
	})

	const handleSearchChange = (value: string) => {
		setSearchQuery(value)
		setCurrentPage(1)
	}

	const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE)
	const paginatedStudents = filteredStudents.slice(
		(currentPage - 1) * PAGE_SIZE,
		currentPage * PAGE_SIZE
	)

	const handleAddStudent = () => {
		setEditingStudent(null)
		openEditStudentModal()
	}

	const handleEditStudent = (student: Student) => {
		setEditingStudent({
			id: student.id,
			name: student.name,
			username: student.username,
			email: student.email ?? "",
			parentEmail: student.parentEmail ?? "",
		})
		openEditStudentModal()
	}

	const handleDeleteStudents = async (ids: string[]) => {
		setLoading(true)
		try {
			const response = await fetch("/api/students/delete", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ids }),
			})

			if (response.ok) {
				const result = await response.json()
				notifications.show({
					title: "Success",
					message: `${result.deleted} student(s) deleted successfully`,
					color: "green",
				})
				fetchStudents()
				return true
			}
			notifications.show({
				title: "Error",
				message: "Failed to delete student(s)",
				color: "red",
			})
			return false
		} finally {
			setLoading(false)
		}
	}

	const handleStudentSuccess = () => {
		fetchStudents()
	}

	const handleSelectStudent = (studentId: string, checked: boolean) => {
		if (checked) {
			selectedStudentsHandlers.append(studentId)
		} else {
			selectedStudentsHandlers.filter((id) => id !== studentId)
		}
	}

	const handleSelectAll = (checked: boolean) => {
		if (checked) {
			selectedStudentsHandlers.setState(paginatedStudents.map((s) => s.id))
		} else {
			selectedStudentsHandlers.setState([])
		}
	}

	const handleBulkDelete = async () => {
		if (selectedStudents.length === 0) {
			return
		}

		const success = await handleDeleteStudents(selectedStudents)
		if (success) {
			selectedStudentsHandlers.setState([])
		}
	}

	const handleGenerateCodes = async (studentIds: string[]) => {
		if (studentIds.length === 0) {
			return
		}

		setGeneratingCodes(true)
		try {
			const response = await fetch("/api/students/generate-codes", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ids: studentIds }),
			})

			if (response.ok) {
				const result = await response.json()
				setGeneratedCodes(result.codes)
				openCodesModal()
				fetchStudents()
				notifications.show({
					title: "Success",
					message: `Generated ${result.codes.length} access code(s)`,
					color: "green",
				})
			} else {
				notifications.show({
					title: "Error",
					message: "Failed to generate access codes",
					color: "red",
				})
			}
		} finally {
			setGeneratingCodes(false)
		}
	}

	const handleBulkGenerateCodes = () => {
		handleGenerateCodes(selectedStudents)
	}

	const handleSingleGenerateCode = (studentId: string) => {
		handleGenerateCodes([studentId])
	}

	const handleViewStats = (studentId: string) => {
		router.push(`/statistics?student=${studentId}`)
	}

	return (
		<Stack gap={24} p={32} h="100%">
			<Box>
				<Title order={1} size={24} fw={600} c="#101828">
					Students Management
				</Title>
				<Text size="sm" c="#475467" mt={4}>
					Manage students&apos; profiles, progress, and classroom assignments.
				</Text>
			</Box>

			<Box
				p={24}
				style={{
					background: "#fff",
					borderRadius: 12,
					border: "1px solid #EAECF0",
					flex: 1,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
					minHeight: 0,
				}}
			>
				<Flex justify="space-between" align="flex-start" mb={24}>
					<Box>
						<Title order={2} size={18} fw={600} c="#101828">
							All student profiles in one place
						</Title>
						<Text size="sm" c="#475467" mt={4}>
							Manage learning progress, teachers, and class connections.
						</Text>
					</Box>
					<Group gap={8}>
						<Button
							leftSection={<FiUpload size={20} />}
							variant="outline"
							color="gray"
							radius={8}
							onClick={openImportModal}
						>
							Import
						</Button>
						<Button
							leftSection={<FiPlus size={20} />}
							color="#0057FF"
							radius={8}
							onClick={handleAddStudent}
						>
							Add New Student
						</Button>
					</Group>
				</Flex>

				<Flex justify="space-between" align="center" mb={24}>
					<Autocomplete
						placeholder="Search students..."
						leftSection={<FiSearch size={16} color="#667085" />}
						value={searchQuery}
						onChange={handleSearchChange}
						data={studentNames}
						w={320}
						radius={8}
						styles={{
							input: { border: "1px solid #D0D5DD" },
						}}
					/>
					{selectedStudents.length > 0 && (
						<Group gap={12}>
							<Text size="sm" c="#344054">
								{selectedStudents.length} selected
							</Text>
							<Button
								leftSection={<FiKey size={16} />}
								color="green"
								variant="light"
								radius={8}
								size="sm"
								loading={generatingCodes}
								onClick={handleBulkGenerateCodes}
							>
								Generate Codes
							</Button>
							<Button
								leftSection={<FiTrash2 size={16} />}
								color="red"
								variant="light"
								radius={8}
								size="sm"
								loading={loading}
								onClick={handleBulkDelete}
							>
								Delete Selected
							</Button>
						</Group>
					)}
				</Flex>

				{loading ? (
					<Flex justify="center" align="center" style={{ flex: 1 }}>
						<Loader color="#0057FF" />
					</Flex>
				) : (
					<StudentsTable
						students={paginatedStudents}
						selectedStudents={selectedStudents}
						onSelectStudent={handleSelectStudent}
						onSelectAll={handleSelectAll}
						onEdit={handleEditStudent}
						onDelete={(id) => handleDeleteStudents([id])}
						onGenerateCode={handleSingleGenerateCode}
						onViewStats={handleViewStats}
						generatingCodes={generatingCodes}
					/>
				)}

				<Flex
					justify="space-between"
					align="center"
					mt={24}
					pt={16}
					style={{ borderTop: "1px solid #EAECF0" }}
				>
					<Text size="sm" c="#475467">
						{Math.min((currentPage - 1) * PAGE_SIZE + 1, filteredStudents.length)} -{" "}
						{Math.min(currentPage * PAGE_SIZE, filteredStudents.length)} of{" "}
						{filteredStudents.length} students
					</Text>
					<Pagination
						total={Math.max(totalPages, 1)}
						value={currentPage}
						onChange={setCurrentPage}
						size="sm"
						radius={8}
						styles={{
							control: {
								border: "1px solid #D0D5DD",
								"&[data-active]": {
									backgroundColor: "#0057FF",
									borderColor: "#0057FF",
								},
							},
						}}
					/>
				</Flex>
			</Box>

			<StudentModal
				opened={editStudentModalOpened}
				onClose={closeEditStudentModal}
				student={editingStudent}
				onSuccess={handleStudentSuccess}
			/>

			<ImportStudentsModal
				opened={importModalOpened}
				onClose={closeImportModal}
				onSuccess={fetchStudents}
			/>

			<GeneratedCodesModal
				opened={codesModalOpened}
				onClose={closeCodesModal}
				codes={generatedCodes}
			/>
		</Stack>
	)
}
