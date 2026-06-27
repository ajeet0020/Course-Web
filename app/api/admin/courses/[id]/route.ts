import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// GET /api/admin/courses/[id] - Get course detail with lessons (Admins only)
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error("GET course by id admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/admin/courses/[id] - Update a course (Admins only)
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, description, thumbnailUrl } = await req.json();

    const course = await prisma.course.update({
      where: { id: params.id },
      data: {
        title,
        description,
        thumbnailUrl,
      },
    });

    return NextResponse.json(course);
  } catch (error) {
    console.error("PATCH course admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/admin/courses/[id] - Delete a course (Admins only)
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.course.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("DELETE course admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
