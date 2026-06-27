import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// PATCH /api/admin/lessons/[id] - Update a lesson (Admins only)
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, videoUrl, order } = await req.json();

    const lesson = await prisma.lesson.update({
      where: { id: params.id },
      data: {
        title,
        videoUrl,
        order: order !== undefined ? parseInt(order) : undefined,
      },
    });

    return NextResponse.json(lesson);
  } catch (error) {
    console.error("PATCH lesson admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/admin/lessons/[id] - Delete a lesson (Admins only)
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { sessionClaims } = auth();
    if (sessionClaims?.metadata?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.lesson.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Lesson deleted successfully" });
  } catch (error) {
    console.error("DELETE lesson admin error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
