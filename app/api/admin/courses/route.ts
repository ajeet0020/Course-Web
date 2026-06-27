import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// GET /api/admin/courses - List all courses (Admins only)
export async function GET() {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const courses = await prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { lessons: true },
        },
      },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error("GET courses admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST /api/admin/courses - Create a new course (Admins only)
export async function POST(req: Request) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, description, thumbnailUrl } = await req.json();

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required" }, { status: 400 });
    }

    const course = await prisma.course.create({
      data: {
        title,
        description,
        thumbnailUrl: thumbnailUrl || null,
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("POST course admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
