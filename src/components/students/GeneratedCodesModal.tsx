"use client"

import {
	ActionIcon,
	Button,
	CopyButton,
	Group,
	Modal,
	ScrollArea,
	Stack,
	Table,
	Text,
} from "@mantine/core"
import { FiCheck, FiCopy, FiFileText } from "react-icons/fi"
import type { GeneratedCode } from "@/types"

interface GeneratedCodesModalProps {
	opened: boolean
	onClose: () => void
	codes: GeneratedCode[]
}

export function GeneratedCodesModal({ opened, onClose, codes }: GeneratedCodesModalProps) {
	const handleExportPDF = () => {
		const printWindow = window.open("", "_blank")
		if (!printWindow) {
			return
		}

		const html = `
			<!DOCTYPE html>
			<html>
			<head>
				<title>Access Codes</title>
				<style>
					body { font-family: Arial, sans-serif; padding: 40px; }
					h1 { color: #101828; margin-bottom: 10px; font-size: 24px; }
					.meta { color: #667085; font-size: 12px; margin-bottom: 20px; }
					table { width: 100%; border-collapse: collapse; }
					th, td { border: 1px solid #EAECF0; padding: 12px; text-align: left; }
					th { background: #F9FAFB; font-weight: 600; font-size: 12px; }
					.code { font-family: monospace; font-size: 16px; font-weight: bold; }
					@media print {
						body { padding: 20px; }
					}
				</style>
			</head>
			<body>
				<h1>Student Access Codes</h1>
				<p class="meta">Generated: ${new Date().toLocaleString()} | Expires: ${new Date(codes[0]?.expiresAt).toLocaleString()}</p>
				<table>
					<thead>
						<tr>
							<th>Name</th>
							<th>Username</th>
							<th>Access Code</th>
						</tr>
					</thead>
					<tbody>
						${codes
							.map(
								(code) => `
							<tr>
								<td>${code.name}</td>
								<td>${code.username}</td>
								<td class="code">${code.code}</td>
							</tr>
						`
							)
							.join("")}
					</tbody>
				</table>
				<script>window.print();</script>
			</body>
			</html>
		`

		printWindow.document.write(html)
		printWindow.document.close()
	}

	const handleExportCSV = () => {
		const headers = ["Name", "Username", "Access Code", "Expires At"]
		const rows = codes.map((code) => [
			code.name,
			code.username,
			code.code,
			new Date(code.expiresAt).toLocaleString(),
		])

		const csvContent = [
			headers.join(","),
			...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
		].join("\n")

		const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
		const url = URL.createObjectURL(blob)
		const link = document.createElement("a")
		link.href = url
		link.download = `access-codes-${new Date().toISOString().split("T")[0]}.csv`
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
		URL.revokeObjectURL(url)
	}

	return (
		<Modal
			opened={opened}
			onClose={onClose}
			title="Generated Access Codes"
			size="lg"
			radius={12}
			styles={{
				title: {
					fontWeight: 600,
					fontSize: 18,
					color: "#101828",
				},
			}}
		>
			<Stack gap={16}>
				<Text size="sm" c="#475467">
					These codes are valid for 1 hour. Students can use them to log in.
				</Text>

				<ScrollArea h={300}>
					<Table highlightOnHover fz="sm">
						<Table.Thead>
							<Table.Tr>
								<Table.Th>Name</Table.Th>
								<Table.Th>Username</Table.Th>
								<Table.Th>Access Code</Table.Th>
								<Table.Th w={60} />
							</Table.Tr>
						</Table.Thead>
						<Table.Tbody>
							{codes.map((code) => (
								<Table.Tr key={code.studentId}>
									<Table.Td>{code.name}</Table.Td>
									<Table.Td>{code.username}</Table.Td>
									<Table.Td>
										<Text fw={600} style={{ fontFamily: "monospace" }}>
											{code.code}
										</Text>
									</Table.Td>
									<Table.Td>
										<CopyButton value={code.code}>
											{({ copied, copy }) => (
												<ActionIcon
													variant="subtle"
													color={copied ? "green" : "gray"}
													size="sm"
													onClick={copy}
													aria-label="Copy code"
												>
													{copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
												</ActionIcon>
											)}
										</CopyButton>
									</Table.Td>
								</Table.Tr>
							))}
						</Table.Tbody>
					</Table>
				</ScrollArea>

				<Text size="xs" c="#667085">
					Expires: {new Date(codes[0]?.expiresAt).toLocaleString()}
				</Text>

				<Group justify="flex-end" gap={8}>
					<Button
						leftSection={<FiFileText size={16} />}
						variant="outline"
						color="gray"
						radius={8}
						onClick={handleExportCSV}
					>
						Export CSV
					</Button>
					<Button
						leftSection={<FiFileText size={16} />}
						variant="outline"
						color="gray"
						radius={8}
						onClick={handleExportPDF}
					>
						Export PDF
					</Button>
					<Button color="#0057FF" radius={8} onClick={onClose}>
						Done
					</Button>
				</Group>
			</Stack>
		</Modal>
	)
}
