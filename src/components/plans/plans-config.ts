import type { FeatureTierConfig, PlanUIConfig } from "@/types"

export function formatPrice(cents: number): string {
	if (cents === 0) {
		return "Free"
	}
	const dollars = cents / 100
	return `$${dollars}/mo`
}

export const PLAN_UI_CONFIG: Record<string, PlanUIConfig> = {
	minimal: {
		useCases: ["Perfect for parents", "Home tutoring", "Individual learning"],
		image: "/Desktop/plan-parent.png",
		badge: "FREE TRIAL",
	},
	professional: {
		useCases: ["Speech therapists", "Single classroom", "Tutoring centers"],
		image: "/Desktop/plan-therapist.png",
	},
	enterprise: {
		useCases: ["Schools & districts", "Multiple classrooms", "Dedicated support"],
		image: "/Desktop/plan-school.png",
	},
}

export const FEATURE_TIER_CONFIG: FeatureTierConfig[] = [
	{
		id: "basic",
		title: "Basic",
		points: [
			"Core educational game",
			"Progress tracking",
			"Student management",
			"Basic reports",
			"Email support",
		],
		buttonText: "Select Basic",
	},
	{
		id: "advanced",
		title: "Advanced + AI",
		subtitle: "Everything in Basic +",
		points: [
			"AI-powered insights",
			"Personalized learning paths",
			"Advanced analytics dashboard",
			"Custom assessments",
			"Priority support",
		],
		buttonText: "Select Advanced + AI",
		recommended: true,
	},
]
