import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
	try {
		const body = await request.json()
		const { ids } = body as { ids: string[] }

		if (!ids || !Array.isArray(ids) || ids.length === 0) {
			return NextResponse.json({ error: "No student IDs provided" }, { status: 400 })
		}

		const students = await prisma.student.findMany({
			where: { userId: { in: ids } },
			select: { userId: true },
		})

		const userIds = students.map((s) => s.userId)

		if (userIds.length === 0) {
			return NextResponse.json({ error: "No students found" }, { status: 404 })
		}

		const result = await prisma.user.deleteMany({
			where: { id: { in: userIds } },
		})

		return NextResponse.json({ deleted: result.count })
	} catch (error) {
		console.error("Error deleting students:", error)
		return NextResponse.json({ error: "Failed to delete students" }, { status: 500 })
	}
}
