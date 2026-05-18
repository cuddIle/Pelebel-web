"use client"

import {
	Box,
	Button,
	Flex,
	Group,
	Loader,
	Modal,
	ScrollArea,
	Select,
	Stack,
	Table,
	Text,
	Title,
} from "@mantine/core"
import { Dropzone } from "@mantine/dropzone"
import { notifications } from "@mantine/notifications"
import { useState } from "react"
import { FiUpload } from "react-icons/fi"
import type { AnalysisResult, ImportResult, MappingKey } from "@/types"

import "@mantine/dropzone/styles.css"

interface ImportStudentsModalProps {
	opened: boolean
	onClose: () => void
	onSuccess: () => void
}

export function ImportStudentsModal({ opened, onClose, onSuccess }: ImportStudentsModalProps) {
	const [step, setStep] = useState<"upload" | "mapping" | "importing" | "results">("upload")
	const [file, setFile] = useState<File | null>(null)
	const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
	const [mapping, setMapping] = useState<Record<MappingKey, string | null>>({
		name: null,
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		account_username: null,
		email: null,
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		parent_email: null,
	})
	const [importResult, setImportResult] = useState<ImportResult | null>(null)
	const [loading, setLoading] = useState(false)

	const handleFileDrop = async (files: File[]) => {
		const uploadedFile = files[0]
		if (!uploadedFile) return

		setFile(uploadedFile)
		setLoading(true)

		const formData = new FormData()
		formData.append("file", uploadedFile)

		try {
			const response = await fetch("/api/students/import/analyze", {
				method: "POST",
				body: formData,
			})

			if (!response.ok) {
				const error = await response.json()
				throw new Error(error.error || "Failed to analyze file")
			}

			const result: AnalysisResult = await response.json()
			setAnalysis(result)
			setMapping({
				name: result.suggestedMapping.name.column,
				// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
				account_username: result.suggestedMapping.account_username.column,
				email: result.suggestedMapping.email.column,
				// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
				parent_email: result.suggestedMapping.parent_email.column,
			})
			setStep("mapping")
		} catch (error) {
			notifications.show({
				title: "Error",
				message: error instanceof Error ? error.message : "Failed to analyze file",
				color: "red",
			})
		} finally {
			setLoading(false)
		}
	}

	const handleImport = async () => {
		if (!file || !mapping.name) {
			notifications.show({
				title: "Error",
				message: "Name mapping is required",
				color: "red",
			})
			return
		}

		setStep("importing")
		setLoading(true)

		const formData = new FormData()
		formData.append("file", file)
		formData.append("mapping", JSON.stringify(mapping))

		try {
			const response = await fetch("/api/students/import", {
				method: "POST",
				body: formData,
			})

			if (!response.ok) {
				const error = await response.json()
				throw new Error(error.error || "Failed to import students")
			}

			const result: ImportResult = await response.json()
			setImportResult(result)
			setStep("results")

			if (result.successful > 0) {
				onSuccess()
			}
		} catch (error) {
			notifications.show({
				title: "Error",
				message: error instanceof Error ? error.message : "Failed to import students",
				color: "red",
			})
			setStep("mapping")
		} finally {
			setLoading(false)
		}
	}

	const handleClose = () => {
		setStep("upload")
		setFile(null)
		setAnalysis(null)
		setMapping({
			name: null,
			// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
			account_username: null,
			email: null,
			// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
			parent_email: null,
		})
		setImportResult(null)
		onClose()
	}

	const columnOptions = analysis
		? [
				{ value: "", label: "-- Not mapped --" },
				...analysis.columns.map((col) => ({ value: col, label: col })),
			]
		: []

	const fieldLabels: Record<MappingKey, string> = {
		name: "Name",
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		account_username: "Username",
		email: "Email",
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		parent_email: "Parent Email",
	}

	return (
		<Modal
			opened={opened}
			onClose={handleClose}
			title="Import Students"
			size="lg"
			radius={12}
			styles={{
				title: { fontWeight: 600, fontSize: 18, color: "#101828" },
			}}
		>
			{step === "upload" && (
				<Stack gap={16}>
					<Text size="sm" c="#475467">
						Upload a CSV or Excel file containing student data.
					</Text>

					<Dropzone
						onDrop={handleFileDrop}
						accept={{
							"text/csv": [".csv"],
							"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
							"application/vnd.ms-excel": [".xls"],
						}}
						maxFiles={1}
						loading={loading}
					>
						<Flex direction="column" align="center" justify="center" gap={12} py={40}>
							<FiUpload size={40} color="#667085" />
							<Text size="sm" c="#475467" ta="center">
								Drag & drop a file here, or click to select
							</Text>
							<Text size="xs" c="#667085">
								Supports CSV, XLS, XLSX
							</Text>
						</Flex>
					</Dropzone>
				</Stack>
			)}

			{step === "mapping" && analysis && (
				<Stack gap={16}>
					<Text size="sm" c="#475467">
						Found {analysis.totalRows} students. Map the columns below and click Import.
					</Text>

					<ScrollArea h={150}>
						<Table highlightOnHover fz="xs">
							<Table.Thead>
								<Table.Tr>
									<Table.Th style={{ whiteSpace: "nowrap", width: 40 }}>#</Table.Th>
									{analysis.columns.map((col) => (
										<Table.Th key={col} style={{ whiteSpace: "nowrap" }}>
											{col}
										</Table.Th>
									))}
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{analysis.sampleData.map((row, i) => (
									<Table.Tr key={`sample-${i}-${Object.values(row).join("-").slice(0, 20)}`}>
										<Table.Td c="#667085">{i + 1}</Table.Td>
										{analysis.columns.map((col) => (
											<Table.Td
												key={col}
												style={{
													maxWidth: 150,
													overflow: "hidden",
													textOverflow: "ellipsis",
												}}
											>
												{row[col]}
											</Table.Td>
										))}
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
					</ScrollArea>

					<Box
						p={16}
						style={{
							backgroundColor: "#F9FAFB",
							borderRadius: 8,
							border: "1px solid #EAECF0",
						}}
					>
						<Stack gap={12}>
							<Group gap={8} align="center" wrap="nowrap">
								<Box style={{ width: 120, flexShrink: 0 }}>
									<Text size="xs" fw={600} c="#667085" tt="uppercase">
										Account Field
									</Text>
								</Box>
								<Box style={{ width: 20, flexShrink: 0 }} />
								<Box style={{ flex: 1 }}>
									<Text size="xs" fw={600} c="#667085" tt="uppercase">
										Import File Column
									</Text>
								</Box>
							</Group>
							{(["name", "account_username", "email", "parent_email"] as MappingKey[]).map(
								(field) => (
									<Group key={field} gap={8} align="center" wrap="nowrap">
										<Box style={{ width: 120, flexShrink: 0 }}>
											<Text size="sm" fw={500} c="#344054">
												{fieldLabels[field]}
											</Text>
										</Box>
										<Text size="sm" c="#667085" style={{ flexShrink: 0 }}>
											←
										</Text>
										<Box style={{ flex: 1 }}>
											<Select
												placeholder="Select column"
												data={columnOptions}
												value={mapping[field] ?? ""}
												onChange={(val) =>
													setMapping((prev) => ({
														...prev,
														[field]: val || null,
													}))
												}
												size="xs"
												radius={6}
											/>
										</Box>
									</Group>
								)
							)}
						</Stack>
					</Box>

					<Group justify="flex-end" gap={8}>
						<Button variant="outline" color="gray" radius={8} onClick={handleClose}>
							Cancel
						</Button>
						<Button color="#0057FF" radius={8} onClick={handleImport} disabled={!mapping.name}>
							Import {analysis.totalRows} Students
						</Button>
					</Group>
				</Stack>
			)}

			{step === "importing" && (
				<Flex direction="column" align="center" justify="center" py={40} gap={16}>
					<Loader color="#0057FF" size="lg" />
					<Text size="sm" c="#475467">
						Importing students...
					</Text>
				</Flex>
			)}

			{step === "results" && importResult && (
				<Stack gap={16}>
					<Flex gap={16}>
						<Box
							p={16}
							style={{
								flex: 1,
								backgroundColor: "#ECFDF3",
								borderRadius: 8,
								border: "1px solid #ABEFC6",
							}}
						>
							<Text size="xl" fw={700} c="#067647">
								{importResult.successful}
							</Text>
							<Text size="sm" c="#067647">
								Imported successfully
							</Text>
						</Box>
						{importResult.failed > 0 && (
							<Box
								p={16}
								style={{
									flex: 1,
									backgroundColor: "#FEF3F2",
									borderRadius: 8,
									border: "1px solid #FECDCA",
								}}
							>
								<Text size="xl" fw={700} c="#B42318">
									{importResult.failed}
								</Text>
								<Text size="sm" c="#B42318">
									Failed
								</Text>
							</Box>
						)}
					</Flex>

					{importResult.imported.length > 0 && (
						<Box>
							<Title order={6} c="#344054" mb={8}>
								Imported Students
							</Title>
							<ScrollArea h={200}>
								<Table highlightOnHover fz="xs">
									<Table.Thead>
										<Table.Tr>
											<Table.Th>Name</Table.Th>
											<Table.Th>Username</Table.Th>
										</Table.Tr>
									</Table.Thead>
									<Table.Tbody>
										{importResult.imported.map((student) => (
											<Table.Tr key={`${student.username}-${student.name}`}>
												<Table.Td>{student.name}</Table.Td>
												<Table.Td>{student.username}</Table.Td>
											</Table.Tr>
										))}
									</Table.Tbody>
								</Table>
							</ScrollArea>
						</Box>
					)}

					{importResult.errors.length > 0 && (
						<Box>
							<Title order={6} c="#B42318" mb={8}>
								Errors
							</Title>
							<ScrollArea h={100}>
								<Stack gap={4}>
									{importResult.errors.map((error) => (
										<Text key={error} size="xs" c="#B42318">
											{error}
										</Text>
									))}
								</Stack>
							</ScrollArea>
						</Box>
					)}

					<Button fullWidth color="#0057FF" radius={8} onClick={handleClose}>
						Done
					</Button>
				</Stack>
			)}
		</Modal>
	)
}
