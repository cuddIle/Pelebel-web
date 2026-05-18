export type PlanSize = "minimal" | "professional" | "enterprise"
export type FeatureTier = "basic" | "advanced"

export interface Plan {
	id: string
	name: string
	studentLimit: number
	isEnterprise: boolean
	basicPrice: number
	advancedPrice: number
}

export interface PlanSizeConfig {
	id: PlanSize
	title: string
	subtitle: string
	useCases: string[]
	image: string
	badge?: string
}

export interface FeatureTierConfig {
	id: FeatureTier
	title: string
	subtitle?: string
	points: string[]
	buttonText: string
	recommended?: boolean
}

export interface PlanPricing {
	basic: string
	advanced: string
}

export interface PlanUIConfig {
	useCases: string[]
	image: string
	badge?: string
}
