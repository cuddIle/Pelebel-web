/**
 * Server-side password hashing using Argon2id
 * IMPORTANT: Only use on the server side!
 */

import { envServer } from "@env/server"
import argon2 from "argon2"

/**
 * Hashes a password using Argon2id
 *
 * @param password - The plaintext password to hash
 * @returns Promise resolving to the hashed password (PHC format string)
 *
 * @example
 * const hashedPassword = await hashPassword("user-password-123");
 * // Returns: $argon2id$v=19$m=65536,t=3,p=4$...
 */
export async function hashPassword(password: string): Promise<string> {
	return argon2.hash(password, {
		type: argon2.argon2id,
		timeCost: envServer.ARGON2_TIME_COST,
		memoryCost: envServer.ARGON2_MEMORY_COST,
		parallelism: envServer.ARGON2_PARALLELISM,
	})
}

/**
 * Verifies a password against a hash
 *
 * @param hash - The stored password hash (PHC format)
 * @param password - The plaintext password to verify
 * @returns Promise resolving to true if password matches, false otherwise
 *
 * @example
 * const isValid = await verifyPassword(storedHash, userInputPassword);
 * if (isValid) {
 *   // Password is correct
 * }
 */
export async function verifyPassword(hash: string, password: string): Promise<boolean> {
	try {
		return await argon2.verify(hash, password)
	} catch (error) {
		// Hash format is invalid or verification failed
		console.error("Password verification error:", error)
		return false
	}
}

/**
 * Checks if a hash needs to be rehashed due to updated parameters
 *
 * This is useful when you update your Argon2 configuration and want to
 * rehash user passwords on their next login.
 *
 * @param hash - The stored password hash (PHC format)
 * @returns Promise resolving to true if hash needs rehashing, false otherwise
 *
 * @example
 * if (await needsRehash(user.passwordHash)) {
 *   user.passwordHash = await hashPassword(password);
 *   await user.save();
 * }
 */
export async function needsRehash(hash: string): Promise<boolean> {
	try {
		return argon2.needsRehash(hash, {
			timeCost: envServer.ARGON2_TIME_COST,
			memoryCost: envServer.ARGON2_MEMORY_COST,
			parallelism: envServer.ARGON2_PARALLELISM,
		})
	} catch (error) {
		console.error("Hash validation error:", error)
		return true
	}
}
