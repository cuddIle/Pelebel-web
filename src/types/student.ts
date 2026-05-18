export interface Student {
	id: string
	name: string
	username: string
	email: string | null
	parentEmail: string | null
	hasActiveCode: boolean
}

export interface StudentFormData {
	id?: string
	name: string
	username: string
	email: string
	parentEmail: string
}

export interface GeneratedCode {
	studentId: string
	name: string
	username: string
	code: string
	expiresAt: string
}

export interface StudentData {
	id: string
	name: string
	email: string | null
	username: string
	image: string | null
}
