/**
 * Tests for password hashing utility
 */

import { describe, expect, it } from "vitest"
import { hashPassword, needsRehash, verifyPassword } from "./password"
import { validatePasswordStrength } from "./password-validation"

describe("hashPassword", () => {
	it("should hash a password", async () => {
		const password = "SecurePassword123!"
		const hash = await hashPassword(password)

		expect(hash).toBeDefined()
		expect(typeof hash).toBe("string")
		expect(hash).toMatch(/^\$argon2id\$/)
	})

	it("should produce different hashes for the same password", async () => {
		const password = "SecurePassword123!"
		const hash1 = await hashPassword(password)
		const hash2 = await hashPassword(password)

		expect(hash1).not.toBe(hash2)
	})

	it("should produce different hashes for different passwords", async () => {
		const password1 = "SecurePassword123!"
		const password2 = "DifferentPassword456!"
		const hash1 = await hashPassword(password1)
		const hash2 = await hashPassword(password2)

		expect(hash1).not.toBe(hash2)
	})
})

describe("verifyPassword", () => {
	it("should verify a correct password", async () => {
		const password = "SecurePassword123!"
		const hash = await hashPassword(password)

		const isValid = await verifyPassword(hash, password)
		expect(isValid).toBe(true)
	})

	it("should reject an incorrect password", async () => {
		const password = "SecurePassword123!"
		const hash = await hashPassword(password)

		const isValid = await verifyPassword(hash, "WrongPassword456!")
		expect(isValid).toBe(false)
	})

	it("should handle invalid hash format", async () => {
		const password = "SecurePassword123!"
		const invalidHash = "invalid-hash-format"

		const isValid = await verifyPassword(invalidHash, password)
		expect(isValid).toBe(false)
	})

	it("should be case-sensitive", async () => {
		const password = "SecurePassword123!"
		const hash = await hashPassword(password)

		const isValid = await verifyPassword(hash, "securepassword123!")
		expect(isValid).toBe(false)
	})

	it("should handle empty password", async () => {
		const hash = await hashPassword("")
		const isValid = await verifyPassword(hash, "")
		expect(isValid).toBe(true)
	})
})

describe("needsRehash", () => {
	it("should return false for a hash with current parameters", async () => {
		const password = "SecurePassword123!"
		const hash = await hashPassword(password)

		const needs = await needsRehash(hash)
		expect(needs).toBe(false)
	})

	it("should return true for invalid hash format", async () => {
		const invalidHash = "invalid-hash-format"

		const needs = await needsRehash(invalidHash)
		expect(needs).toBe(true)
	})
})


describe("Integration tests", () => {
	it("should hash, verify, and validate a complete workflow", async () => {
		const password = "MySecurePassword123!"

		// Validate password strength
		const validation = validatePasswordStrength(password)
		expect(validation.isValid).toBe(true)

		// Hash the password
		const hash = await hashPassword(password)
		expect(hash).toMatch(/^\$argon2id\$/)

		// Verify correct password
		const isValid = await verifyPassword(hash, password)
		expect(isValid).toBe(true)

		// Verify incorrect password
		const isInvalid = await verifyPassword(hash, "WrongPassword!")
		expect(isInvalid).toBe(false)

		// Check if rehash is needed
		const needs = await needsRehash(hash)
		expect(needs).toBe(false)
	})

	it("should handle multiple users with same password", async () => {
		const password = "SharedPassword123!"

		const hash1 = await hashPassword(password)
		const hash2 = await hashPassword(password)

		// Hashes should be different (different salts)
		expect(hash1).not.toBe(hash2)

		// Both should verify correctly
		expect(await verifyPassword(hash1, password)).toBe(true)
		expect(await verifyPassword(hash2, password)).toBe(true)
	})
})
