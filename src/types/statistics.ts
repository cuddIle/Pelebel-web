export interface ProgressCategory {
	id: string
	title: string
	completed: number
	total: number
	status: "Completed" | "Not Started" | "In Progress"
	progress: number
	color: string
}
