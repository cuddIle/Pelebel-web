/**
 * Client-safe password validation utilities
 * These functions can be used in both client and server components
 *
 * Note: This is separated from password.ts to avoid importing server-only
 * dependencies (argon2, @env) in client components.
 */

export interface PasswordValidationResult {
	isValid: boolean
	errors: string[]
}

/**
 * Validates password strength
 *
 * Requirements:
 * - At least 8 characters long
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - Maximum 128 characters
 *
 * @param password - The password to validate
 * @returns Object with validation result and error messages
 */
export function validatePasswordStrength(password: string): PasswordValidationResult {
	const errors: string[] = []

	if (password.length < 8) {
		errors.push("Password must be at least 8 characters long")
	}
	if (!/[A-Z]/.test(password)) {
		errors.push("Password must contain at least one uppercase letter")
	}
	if (!/[a-z]/.test(password)) {
		errors.push("Password must contain at least one lowercase letter")
	}
	if (!/[0-9]/.test(password)) {
		errors.push("Password must contain at least one number")
	}
	if (password.length > 128) {
		errors.push("Password must not exceed 128 characters")
	}

	return {
		isValid: errors.length === 0,
		errors,
	}
}
