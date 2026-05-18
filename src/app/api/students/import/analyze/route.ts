import { NextResponse } from "next/server"
import * as xlsx from "xlsx"
import type { AnalysisResult, ColumnMapping } from "@/types"

const NAME_PATTERNS = [
	/^(full[_\s]?)?name$/i,
	/^student[_\s]?name$/i,
	/^(first[_\s]?name|last[_\s]?name)$/i,
	/^(child|pupil)[_\s]?name$/i,
	/^naam$/i,
	/^nombre$/i,
]

const FIRST_NAME_PATTERNS = [/^first[_\s]?name$/i, /^given[_\s]?name$/i, /^voornaam$/i]
const LAST_NAME_PATTERNS = [
	/^last[_\s]?name$/i,
	/^surname$/i,
	/^family[_\s]?name$/i,
	/^achternaam$/i,
]

const USERNAME_PATTERNS = [
	/^(account[_\s]?)?user[_\s]?name$/i,
	/^login$/i,
	/^student[_\s]?id$/i,
	/^id$/i,
	/^account$/i,
]

const EMAIL_PATTERNS = [/^e?-?mail$/i, /^student[_\s]?e?-?mail$/i, /^email[_\s]?address$/i]

const PARENT_EMAIL_PATTERNS = [
	/^parent[_\s]?e?-?mail$/i,
	/^guardian[_\s]?e?-?mail$/i,
	/^(mother|father|mom|dad)[_\s]?e?-?mail$/i,
	/^contact[_\s]?e?-?mail$/i,
	/^family[_\s]?e?-?mail$/i,
]

function matchColumn(
	columns: string[],
	patterns: RegExp[]
): { column: string | null; confidence: "high" | "medium" | "low" } {
	for (const pattern of patterns) {
		for (const col of columns) {
			if (pattern.test(col.trim())) {
				return { column: col, confidence: "high" }
			}
		}
	}
	return { column: null, confidence: "low" }
}

function findNameColumns(columns: string[]): {
	nameColumn: string | null
	firstNameColumn: string | null
	lastNameColumn: string | null
	confidence: "high" | "medium" | "low"
} {
	const nameMatch = matchColumn(columns, NAME_PATTERNS)
	const matchedColumn = nameMatch.column
	if (
		matchedColumn &&
		!FIRST_NAME_PATTERNS.some((p) => p.test(matchedColumn)) &&
		!LAST_NAME_PATTERNS.some((p) => p.test(matchedColumn))
	) {
		return {
			nameColumn: matchedColumn,
			firstNameColumn: null,
			lastNameColumn: null,
			confidence: "high",
		}
	}

	const firstNameMatch = matchColumn(columns, FIRST_NAME_PATTERNS)
	const lastNameMatch = matchColumn(columns, LAST_NAME_PATTERNS)

	if (firstNameMatch.column && lastNameMatch.column) {
		return {
			nameColumn: null,
			firstNameColumn: firstNameMatch.column,
			lastNameColumn: lastNameMatch.column,
			confidence: "high",
		}
	}

	if (firstNameMatch.column || lastNameMatch.column) {
		return {
			nameColumn: null,
			firstNameColumn: firstNameMatch.column,
			lastNameColumn: lastNameMatch.column,
			confidence: "medium",
		}
	}

	return {
		nameColumn: null,
		firstNameColumn: null,
		lastNameColumn: null,
		confidence: "low",
	}
}

function analyzeColumns(
	columns: string[],
	_sampleData: Record<string, string>[]
): AnalysisResult["suggestedMapping"] {
	const nameAnalysis = findNameColumns(columns)
	const usernameMatch = matchColumn(columns, USERNAME_PATTERNS)
	const emailMatch = matchColumn(columns, EMAIL_PATTERNS)
	const parentEmailMatch = matchColumn(columns, PARENT_EMAIL_PATTERNS)

	let nameMapping: ColumnMapping
	if (nameAnalysis.nameColumn) {
		nameMapping = {
			field: "name",
			column: nameAnalysis.nameColumn,
			confidence: nameAnalysis.confidence,
			note: `Mapped to "${nameAnalysis.nameColumn}"`,
		}
	} else if (nameAnalysis.firstNameColumn && nameAnalysis.lastNameColumn) {
		nameMapping = {
			field: "name",
			column: `${nameAnalysis.firstNameColumn}+${nameAnalysis.lastNameColumn}`,
			confidence: nameAnalysis.confidence,
			note: `Will combine "${nameAnalysis.firstNameColumn}" and "${nameAnalysis.lastNameColumn}"`,
		}
	} else if (nameAnalysis.firstNameColumn) {
		nameMapping = {
			field: "name",
			column: nameAnalysis.firstNameColumn,
			confidence: "medium",
			note: `Using "${nameAnalysis.firstNameColumn}" only (no last name found)`,
		}
	} else {
		nameMapping = {
			field: "name",
			column: null,
			confidence: "low",
			note: "No name column detected - please select manually",
		}
	}

	const usernameMapping: ColumnMapping = usernameMatch.column
		? {
				field: "account_username",
				column: usernameMatch.column,
				confidence: usernameMatch.confidence,
				note: `Mapped to "${usernameMatch.column}"`,
			}
		: {
				field: "account_username",
				column: null,
				confidence: "medium",
				note: "No username column found - will auto-generate from name",
			}

	const emailMapping: ColumnMapping = emailMatch.column
		? {
				field: "email",
				column: emailMatch.column,
				confidence: emailMatch.confidence,
				note: `Mapped to "${emailMatch.column}"`,
			}
		: {
				field: "email",
				column: null,
				confidence: "low",
				note: "No email column detected (optional)",
			}

	const parentEmailMapping: ColumnMapping = parentEmailMatch.column
		? {
				field: "parent_email",
				column: parentEmailMatch.column,
				confidence: parentEmailMatch.confidence,
				note: `Mapped to "${parentEmailMatch.column}"`,
			}
		: {
				field: "parent_email",
				column: null,
				confidence: "low",
				note: "No parent email column detected (optional)",
			}

	return {
		name: nameMapping,
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		account_username: usernameMapping,
		email: emailMapping,
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		parent_email: parentEmailMapping,
	}
}

export async function POST(request: Request) {
	try {
		const formData = await request.formData()
		const file = formData.get("file") as File

		if (!file) {
			return NextResponse.json({ error: "No file provided" }, { status: 400 })
		}

		const buffer = await file.arrayBuffer()
		const workbook = xlsx.read(buffer, { type: "array" })
		const sheetName = workbook.SheetNames[0]
		const sheet = workbook.Sheets[sheetName]
		const data = xlsx.utils.sheet_to_json<Record<string, string>>(sheet, {
			defval: "",
		})

		if (data.length === 0) {
			return NextResponse.json({ error: "File is empty or has no data rows" }, { status: 400 })
		}

		const columns = Object.keys(data[0])
		const sampleData = data.slice(0, 5).map((row) => {
			const sample: Record<string, string> = {}
			for (const col of columns) {
				sample[col] = String(row[col] ?? "").slice(0, 50)
			}
			return sample
		})

		const suggestedMapping = analyzeColumns(columns, sampleData)

		const result: AnalysisResult = {
			columns,
			sampleData,
			suggestedMapping,
			totalRows: data.length,
		}

		return NextResponse.json(result)
	} catch (error) {
		console.error("Error analyzing file:", error)
		return NextResponse.json(
			{
				error: "Failed to analyze file. Please ensure it's a valid CSV or Excel file.",
			},
			{ status: 400 }
		)
	}
}
