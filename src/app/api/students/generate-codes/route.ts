import { randomBytes } from "node:crypto"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

function generateAccessCode(): string {
	const length = 6
	const charset = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // Exclude confusing chars like 0, O, 1, I
	const bytes = randomBytes(length)
	let code = ""

	for (let i = 0; i < length; i++) {
		code += charset[bytes[i] % charset.length]
	}

	return code
}

export async function POST(request: Request) {
	try {
		const body = await request.json()
		const { ids } = body as { ids: string[] }

		if (!ids || !Array.isArray(ids) || ids.length === 0) {
			return NextResponse.json({ error: "No student IDs provided" }, { status: 400 })
		}

		// Verify all students exist
		const students = await prisma.student.findMany({
			where: { userId: { in: ids } },
			include: {
				user: {
					select: { name: true },
				},
			},
		})

		if (students.length !== ids.length) {
			return NextResponse.json({ error: "Some students not found" }, { status: 404 })
		}

		const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now

		const generatedCodes: {
			studentId: string
			name: string
			username: string
			code: string
			expiresAt: Date
		}[] = []

		for (const student of students) {
			const code = generateAccessCode()

			// Delete any existing codes for this student before creating a new one
			await prisma.accessCode.deleteMany({
				where: { studentId: student.userId },
			})

			await prisma.accessCode.create({
				data: {
					code,
					studentId: student.userId,
					expiresAt,
				},
			})

			generatedCodes.push({
				studentId: student.userId,
				name: student.user.name ?? "",
				username: student.username,
				code,
				expiresAt,
			})
		}

		return NextResponse.json({
			codes: generatedCodes,
			expiresAt,
		})
	} catch (error) {
		console.error("Error generating access codes:", error)
		return NextResponse.json({ error: "Failed to generate access codes" }, { status: 500 })
	}
}

// GET endpoint to fetch active codes for students
export async function GET(request: Request) {
	try {
		const { searchParams } = new URL(request.url)
		const idsParam = searchParams.get("ids")

		if (!idsParam) {
			return NextResponse.json({ error: "No student IDs provided" }, { status: 400 })
		}

		const ids = idsParam.split(",")

		const accessCodes = await prisma.accessCode.findMany({
			where: {
				studentId: { in: ids },
				expiresAt: { gt: new Date() },
			},
			include: {
				student: {
					include: {
						user: {
							select: { name: true },
						},
					},
				},
			},
			orderBy: { createdAt: "desc" },
		})

		const codes = accessCodes.map((ac) => ({
			studentId: ac.studentId,
			name: ac.student.user.name ?? "",
			username: ac.student.username,
			code: ac.code,
			expiresAt: ac.expiresAt,
			createdAt: ac.createdAt,
		}))

		return NextResponse.json({ codes })
	} catch (error) {
		console.error("Error fetching access codes:", error)
		return NextResponse.json({ error: "Failed to fetch access codes" }, { status: 500 })
	}
}
