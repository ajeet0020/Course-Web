import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// POST /api/admin/lessons - Add a lesson (Admins only)
export async function POST(req: Request) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, title, videoUrl, order } = await req.json();

    if (!courseId || !title) {
      return NextResponse.json({ error: "courseId and title are required" }, { status: 400 });
    }

    // Auto-calculate order if not provided
    let finalOrder = order;
    if (finalOrder === undefined || finalOrder === null) {
      const lessonsCount = await prisma.lesson.count({
        where: { courseId },
      });
      finalOrder = lessonsCount + 1;
    }

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        title,
        videoUrl: videoUrl || null,
        order: finalOrder,
      },
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error("POST lesson admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
