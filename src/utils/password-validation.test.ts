import { describe, expect, it } from "vitest"
import { validatePasswordStrength } from "./password-validation"

describe("validatePasswordStrength", () => {
	describe("valid passwords", () => {
		it("accepts a password meeting all requirements", () => {
			const result = validatePasswordStrength("Password1")
			expect(result.isValid).toBe(true)
			expect(result.errors).toHaveLength(0)
		})

		it("accepts a password with special characters", () => {
			const result = validatePasswordStrength("Password1!")
			expect(result.isValid).toBe(true)
			expect(result.errors).toHaveLength(0)
		})

		it("accepts a password at exactly 8 characters", () => {
			const result = validatePasswordStrength("Passwo1d")
			expect(result.isValid).toBe(true)
			expect(result.errors).toHaveLength(0)
		})

		it("accepts a password at exactly 128 characters", () => {
			const longPassword = `${"A".repeat(63) + "a".repeat(64)}1`
			expect(longPassword.length).toBe(128)
			const result = validatePasswordStrength(longPassword)
			expect(result.isValid).toBe(true)
			expect(result.errors).toHaveLength(0)
		})
	})

	describe("minimum length validation", () => {
		it("rejects passwords shorter than 8 characters", () => {
			const result = validatePasswordStrength("Pass1")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must be at least 8 characters long")
		})

		it("rejects empty password", () => {
			const result = validatePasswordStrength("")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must be at least 8 characters long")
		})

		it("rejects 7 character password", () => {
			const result = validatePasswordStrength("Passw1a")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must be at least 8 characters long")
		})
	})

	describe("uppercase letter validation", () => {
		it("rejects passwords without uppercase letters", () => {
			const result = validatePasswordStrength("password1")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must contain at least one uppercase letter")
		})
	})

	describe("lowercase letter validation", () => {
		it("rejects passwords without lowercase letters", () => {
			const result = validatePasswordStrength("PASSWORD1")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must contain at least one lowercase letter")
		})
	})

	describe("number validation", () => {
		it("rejects passwords without numbers", () => {
			const result = validatePasswordStrength("Passwordd")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must contain at least one number")
		})
	})

	describe("maximum length validation", () => {
		it("rejects passwords exceeding 128 characters", () => {
			const longPassword = `${"A".repeat(64) + "a".repeat(64)}1`
			expect(longPassword.length).toBe(129)
			const result = validatePasswordStrength(longPassword)
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must not exceed 128 characters")
		})
	})

	describe("multiple validation errors", () => {
		it("returns all applicable errors for invalid password", () => {
			const result = validatePasswordStrength("abc")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must be at least 8 characters long")
			expect(result.errors).toContain("Password must contain at least one uppercase letter")
			expect(result.errors).toContain("Password must contain at least one number")
		})

		it("returns all errors for all-numbers password", () => {
			const result = validatePasswordStrength("12345678")
			expect(result.isValid).toBe(false)
			expect(result.errors).toContain("Password must contain at least one uppercase letter")
			expect(result.errors).toContain("Password must contain at least one lowercase letter")
		})
	})
})
