import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export async function GET() {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
	}

	const userEmail = session.user.email

	if (!userEmail) {
		return NextResponse.json({ error: "User email not found" }, { status: 400 })
	}

	const students = await prisma.student.findMany({
		where: {
			parentEmail: userEmail,
		},
		include: {
			user: {
				select: {
					id: true,
					name: true,
					email: true,
					image: true,
				},
			},
		},
	})

	const formattedStudents = students.map((student) => ({
		id: student.userId,
		name: student.user.name ?? "",
		email: student.user.email,
		username: student.username,
		image: student.user.image,
	}))

	return NextResponse.json(formattedStudents)
}
