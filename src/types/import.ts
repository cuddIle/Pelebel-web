export interface ColumnMapping {
	field: string
	column: string | null
	confidence: "high" | "medium" | "low"
	note: string
	alternatives?: string[]
}

export interface AnalysisResult {
	columns: string[]
	sampleData: Record<string, string>[]
	suggestedMapping: {
		name: ColumnMapping
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		account_username: ColumnMapping
		email: ColumnMapping
		// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
		parent_email: ColumnMapping
	}
	totalRows: number
}

export interface ImportResult {
	successful: number
	failed: number
	errors: string[]
	imported: { name: string; username: string }[]
}

export interface ImportMapping {
	name: string | null
	// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
	account_username: string | null
	email: string | null
	// biome-ignore lint/style/useNamingConvention: database field name uses snake_case
	parent_email: string | null
}

export type MappingKey = "name" | "account_username" | "email" | "parent_email"
