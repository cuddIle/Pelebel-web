import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params

	const student = await prisma.student.findUnique({
		where: { userId: id },
		include: {
			user: {
				select: {
					id: true,
					name: true,
					email: true,
				},
			},
		},
	})

	if (!student) {
		return NextResponse.json({ error: "Student not found" }, { status: 404 })
	}

	return NextResponse.json({
		id: student.userId,
		name: student.user.name ?? "",
		email: student.user.email,
		username: student.username,
		parentEmail: student.parentEmail,
	})
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params
	const body = await request.json()
	const { name, username, email, parentEmail } = body

	if (!name || !username) {
		return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
	}

	const student = await prisma.student.findUnique({
		where: { userId: id },
		include: { user: true },
	})

	if (!student) {
		return NextResponse.json({ error: "Student not found" }, { status: 404 })
	}

	if (username !== student.username) {
		const existingStudent = await prisma.student.findUnique({
			where: { username },
		})

		if (existingStudent) {
			return NextResponse.json({ error: "Username already exists" }, { status: 400 })
		}
	}

	await prisma.$transaction([
		prisma.user.update({
			where: { id },
			data: {
				name,
				email: email || null,
			},
		}),
		prisma.student.update({
			where: { userId: id },
			data: {
				username,
				parentEmail: parentEmail || null,
			},
		}),
	])

	return NextResponse.json({
		id,
		name,
		email: email || null,
		username,
		parentEmail: parentEmail || null,
	})
}
