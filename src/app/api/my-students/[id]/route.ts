export const dynamic = "force-dynamic";

import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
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

	const { id } = await params

	const student = await prisma.student.findUnique({
		where: {
			userId: id,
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

	if (!student) {
		return NextResponse.json({ error: "Student not found" }, { status: 404 })
	}

	if (student.parentEmail !== userEmail) {
		return NextResponse.json({ error: "You do not have access to this student" }, { status: 403 })
	}

	return NextResponse.json({
		id: student.userId,
		name: student.user.name ?? "",
		email: student.user.email,
		username: student.username,
		image: student.user.image,
	})
}
