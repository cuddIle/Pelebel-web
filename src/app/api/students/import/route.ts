import { NextResponse } from "next/server"
import * as xlsx from "xlsx"
import { prisma } from "@/lib/prisma"
import type { ImportMapping } from "@/types"

function generateUsername(name: string, existingUsernames: Set<string>): string {
	const base = name
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "")
		.slice(0, 15)

	let username = base || "student"
	let counter = 1

	while (existingUsernames.has(username)) {
		username = `${base}${counter}`
		counter++
	}

	existingUsernames.add(username)
	return username
}

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: multi-step import with validation and error handling
export async function POST(request: Request) {
	try {
		const formData = await request.formData()
		const file = formData.get("file") as File
		const mappingJson = formData.get("mapping") as string

		if (!file || !mappingJson) {
			return NextResponse.json({ error: "File and mapping are required" }, { status: 400 })
		}

		const mapping: ImportMapping = JSON.parse(mappingJson)

		if (!mapping.name) {
			return NextResponse.json({ error: "Name mapping is required" }, { status: 400 })
		}

		const buffer = await file.arrayBuffer()
		const workbook = xlsx.read(buffer, { type: "array" })
		const sheetName = workbook.SheetNames[0]
		const sheet = workbook.Sheets[sheetName]
		const data = xlsx.utils.sheet_to_json<Record<string, string>>(sheet, {
			defval: "",
		})

		const existingStudents = await prisma.student.findMany({
			select: { username: true },
		})
		const existingUsernames = new Set(existingStudents.map((s) => s.username))

		const results = {
			successful: 0,
			failed: 0,
			errors: [] as string[],
			imported: [] as { name: string; username: string }[],
		}

		for (let i = 0; i < data.length; i++) {
			const row = data[i]
			const rowNum = i + 2

			try {
				let name: string
				if (mapping.name.includes("+")) {
					const [firstCol, lastCol] = mapping.name.split("+")
					const firstName = String(row[firstCol] ?? "").trim()
					const lastName = String(row[lastCol] ?? "").trim()
					name = `${firstName} ${lastName}`.trim()
				} else {
					name = String(row[mapping.name] ?? "").trim()
				}

				if (!name) {
					results.failed++
					results.errors.push(`Row ${rowNum}: Missing name`)
					continue
				}

				let username: string
				if (!mapping.account_username) {
					username = generateUsername(name, existingUsernames)
				} else {
					username = String(row[mapping.account_username] ?? "").trim()
					if (!username) {
						username = generateUsername(name, existingUsernames)
					} else if (existingUsernames.has(username)) {
						results.failed++
						results.errors.push(`Row ${rowNum}: Username "${username}" already exists`)
						continue
					}
					existingUsernames.add(username)
				}

				const email = mapping.email ? String(row[mapping.email] ?? "").trim() || null : null
				const parentEmail = mapping.parent_email
					? String(row[mapping.parent_email] ?? "").trim() || null
					: null

				await prisma.user.create({
					data: {
						name,
						email,
						emailVerified: true,
						status: "active",
						student: {
							create: {
								username,
								parentEmail,
							},
						},
					},
				})

				results.successful++
				results.imported.push({ name, username })
			} catch (error) {
				results.failed++
				results.errors.push(
					`Row ${rowNum}: ${error instanceof Error ? error.message : "Unknown error"}`
				)
			}
		}

		return NextResponse.json(results)
	} catch (error) {
		console.error("Error importing students:", error)
		return NextResponse.json({ error: "Failed to import students" }, { status: 500 })
	}
}
