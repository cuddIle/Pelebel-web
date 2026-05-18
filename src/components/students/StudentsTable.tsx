"use client"

import {
	ActionIcon,
	Avatar,
	Badge,
	Box,
	Checkbox,
	Group,
	ScrollArea,
	Table,
	Text,
} from "@mantine/core"
import { FiBarChart2, FiEdit, FiKey, FiTrash2 } from "react-icons/fi"
import type { Student } from "@/types"

interface StudentsTableProps {
	students: Student[]
	selectedStudents: string[]
	onSelectStudent: (studentId: string, checked: boolean) => void
	onSelectAll: (checked: boolean) => void
	onEdit: (student: Student) => void
	onDelete: (studentId: string) => void
	onGenerateCode: (studentId: string) => void
	onViewStats: (studentId: string) => void
	generatingCodes: boolean
}

export function StudentsTable({
	students,
	selectedStudents,
	onSelectStudent,
	onSelectAll,
	onEdit,
	onDelete,
	onGenerateCode,
	onViewStats,
	generatingCodes,
}: StudentsTableProps) {
	const allSelected = students.length > 0 && students.every((s) => selectedStudents.includes(s.id))
	const someSelected = students.some((s) => selectedStudents.includes(s.id)) && !allSelected

	return (
		<ScrollArea style={{ flex: 1, minHeight: 0 }}>
			<Table verticalSpacing="md" highlightOnHover>
				<Table.Thead>
					<Table.Tr style={{ borderBottom: "1px solid #EAECF0" }}>
						<Table.Th w={40}>
							<Checkbox
								checked={allSelected}
								indeterminate={someSelected}
								onChange={(e) => onSelectAll(e.currentTarget.checked)}
								aria-label="Select all students"
							/>
						</Table.Th>
						<Table.Th c="#475467" fw={500} fz={12}>
							Student
						</Table.Th>
						<Table.Th c="#475467" fw={500} fz={12}>
							Email
						</Table.Th>
						<Table.Th c="#475467" fw={500} fz={12}>
							Parent Email
						</Table.Th>
						<Table.Th c="#475467" fw={500} fz={12}>
							Actions
						</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{students.map((student) => (
						<Table.Tr
							key={student.id}
							style={{ borderBottom: "1px solid #EAECF0" }}
							bg={selectedStudents.includes(student.id) ? "var(--mantine-color-blue-0)" : undefined}
						>
							<Table.Td>
								<Checkbox
									checked={selectedStudents.includes(student.id)}
									onChange={(e) => onSelectStudent(student.id, e.currentTarget.checked)}
									aria-label={`Select ${student.name}`}
								/>
							</Table.Td>
							<Table.Td>
								<Group gap={12}>
									<Avatar size={40} radius="xl" color="blue">
										{student.name.charAt(0)}
									</Avatar>
									<Box>
										<Group gap={8}>
											<Text fw={500} size="sm" c="#101828">
												{student.name}
											</Text>
											{student.hasActiveCode && (
												<Badge size="xs" color="green" variant="light">
													Active Code
												</Badge>
											)}
										</Group>
										<Text size="xs" c="#475467">
											{student.username}
										</Text>
									</Box>
								</Group>
							</Table.Td>
							<Table.Td>
								<Text size="sm" c="#475467">
									{student.email ?? "-"}
								</Text>
							</Table.Td>
							<Table.Td>
								<Text size="sm" c="#475467">
									{student.parentEmail ?? "-"}
								</Text>
							</Table.Td>
							<Table.Td>
								<Group gap={8}>
									<ActionIcon
										variant="subtle"
										color="blue"
										size="sm"
										aria-label="View statistics"
										onClick={() => onViewStats(student.id)}
									>
										<FiBarChart2 size={18} />
									</ActionIcon>
									<ActionIcon
										variant="subtle"
										color="green"
										size="sm"
										aria-label="Generate access code"
										onClick={() => onGenerateCode(student.id)}
										loading={generatingCodes}
									>
										<FiKey size={18} />
									</ActionIcon>
									<ActionIcon
										variant="subtle"
										color="gray"
										size="sm"
										aria-label="Edit student"
										onClick={() => onEdit(student)}
									>
										<FiEdit size={18} />
									</ActionIcon>
									<ActionIcon
										variant="subtle"
										color="gray"
										size="sm"
										aria-label="Delete student"
										onClick={() => onDelete(student.id)}
									>
										<FiTrash2 size={18} />
									</ActionIcon>
								</Group>
							</Table.Td>
						</Table.Tr>
					))}
					{students.length === 0 && (
						<Table.Tr>
							<Table.Td colSpan={5}>
								<Text ta="center" c="#475467" py={32}>
									No students found
								</Text>
							</Table.Td>
						</Table.Tr>
					)}
				</Table.Tbody>
			</Table>
		</ScrollArea>
	)
}
