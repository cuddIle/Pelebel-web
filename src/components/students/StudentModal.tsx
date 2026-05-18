"use client"

import { Button, Group, Modal, Stack, TextInput } from "@mantine/core"
import { useForm } from "@mantine/form"
import { notifications } from "@mantine/notifications"
import { useEffect, useState } from "react"
import type { StudentFormData } from "@/types"

interface StudentModalProps {
	opened: boolean
	onClose: () => void
	student?: StudentFormData | null
	onSuccess: (data: { generatedPassword?: string }) => void
}

export function StudentModal({ opened, onClose, student, onSuccess }: StudentModalProps) {
	const [loading, setLoading] = useState(false)
	const isEditing = !!student?.id

	const form = useForm<StudentFormData>({
		initialValues: {
			name: "",
			username: "",
			email: "",
			parentEmail: "",
		},
		validate: {
			name: (value) => (!value ? "Name is required" : null),
			username: (value) => (!value ? "Username is required" : null),
		},
	})

	useEffect(() => {
		if (opened && student) {
			form.setValues({
				name: student.name ?? "",
				username: student.username ?? "",
				email: student.email ?? "",
				parentEmail: student.parentEmail ?? "",
			})
		} else if (opened && !student) {
			form.reset()
		}
	}, [opened, student, form.setValues, form.reset])

	const handleSubmit = async (values: StudentFormData) => {
		setLoading(true)

		const url = isEditing ? `/api/students/${student.id}` : "/api/students"
		const method = isEditing ? "PUT" : "POST"

		const response = await fetch(url, {
			method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(values),
		})

		const data = await response.json()

		if (!response.ok) {
			notifications.show({
				title: "Error",
				message: data.error || "Failed to save student",
				color: "red",
			})
			setLoading(false)
			return
		}

		notifications.show({
			title: "Success",
			message: isEditing ? "Student updated successfully" : "Student created successfully",
			color: "green",
		})

		setLoading(false)
		form.reset()
		onSuccess({ generatedPassword: data.generatedPassword })
		onClose()
	}

	const handleClose = () => {
		form.reset()
		onClose()
	}

	return (
		<Modal
			opened={opened}
			onClose={handleClose}
			title={isEditing ? "Edit Student" : "Add New Student"}
			size="md"
			radius={12}
			styles={{
				title: {
					fontWeight: 600,
					fontSize: 18,
					color: "#101828",
				},
			}}
		>
			<form onSubmit={form.onSubmit(handleSubmit)}>
				<Stack gap={16}>
					<TextInput
						label="Name"
						placeholder="Enter student name"
						required
						radius={8}
						styles={{
							input: { border: "1px solid #D0D5DD" },
						}}
						{...form.getInputProps("name")}
					/>

					<TextInput
						label="Account Username"
						placeholder="Enter account username"
						required
						radius={8}
						styles={{
							input: { border: "1px solid #D0D5DD" },
						}}
						{...form.getInputProps("username")}
					/>

					<TextInput
						label="Email"
						placeholder="Enter email (optional)"
						type="email"
						radius={8}
						styles={{
							input: { border: "1px solid #D0D5DD" },
						}}
						{...form.getInputProps("email")}
					/>

					<TextInput
						label="Parent Email"
						placeholder="Enter parent email (optional)"
						type="email"
						radius={8}
						styles={{
							input: { border: "1px solid #D0D5DD" },
						}}
						{...form.getInputProps("parentEmail")}
					/>

					<Group justify="flex-end" mt={8}>
						<Button variant="outline" onClick={handleClose} radius={8} color="gray">
							Cancel
						</Button>
						<Button type="submit" loading={loading} radius={8} color="#0057FF">
							{isEditing ? "Save Changes" : "Create Student"}
						</Button>
					</Group>
				</Stack>
			</form>
		</Modal>
	)
}
