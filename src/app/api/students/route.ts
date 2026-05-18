import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
	const students = await prisma.student.findMany({
		include: {
			user: {
				select: {
					id: true,
					name: true,
					email: true,
				},
			},
			accessCodes: {
				where: {
					expiresAt: { gt: new Date() },
				},
				orderBy: { createdAt: "desc" },
				take: 1,
			},
		},
	})

	const formattedStudents = students.map((student) => ({
		id: student.userId,
		name: student.user.name ?? "",
		email: student.user.email,
		username: student.username,
		parentEmail: student.parentEmail,
		hasActiveCode: student.accessCodes.length > 0,
	}))

	return NextResponse.json(formattedStudents)
}

export async function POST(request: Request) {
	const body = await request.json()
	const { name, username, email, parentEmail } = body

	if (!name || !username) {
		return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
	}

	const existingStudent = await prisma.student.findUnique({
		where: { username },
	})

	if (existingStudent) {
		return NextResponse.json({ error: "Username already exists" }, { status: 400 })
	}

	const user = await prisma.user.create({
		data: {
			name,
			email: email || null,
			emailVerified: true,
			status: "active",
			student: {
				create: {
					username,
					parentEmail: parentEmail || null,
				},
			},
		},
		include: {
			student: true,
		},
	})

	return NextResponse.json({
		id: user.id,
		name: user.name,
		email: user.email,
		username: user.student?.username,
		parentEmail: user.student?.parentEmail,
	})
}
