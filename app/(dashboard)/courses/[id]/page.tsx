import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import CoursePlayerClient from "./CoursePlayerClient";

export const revalidate = 0; // Disable page cache for live updates

export default async function CoursePlayerPage({ params }: { params: { id: string } }) {
  const { userId, sessionClaims } = auth();

  if (!userId) {
    redirect("/login");
  }

  // Fetch course details with ordered lessons
  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: {
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!course) {
    redirect("/dashboard");
  }

  // Fetch student's initial progress for all lessons in this course
  const progressList = await prisma.progress.findMany({
    where: {
      userId,
      lessonId: {
        in: course.lessons.map((l) => l.id),
      },
    },
  });

  // Fetch certificate if it exists
  const certificate = await prisma.certificate.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId: course.id,
      },
    },
  });

  // Convert schema models to plain JS objects for client-side serialization
  const serializedCourse = {
    id: course.id,
    title: course.title,
    description: course.description,
    lessons: course.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      videoUrl: l.videoUrl,
      order: l.order,
    })),
  };

  const serializedProgress = progressList.map((p) => ({
    lessonId: p.lessonId,
    watchedSeconds: p.watchedSeconds,
    isCompleted: p.isCompleted,
  }));

  const userRole = sessionClaims?.metadata?.role || "student";

  return (
    <CoursePlayerClient
      course={serializedCourse}
      initialProgress={serializedProgress}
      initialCertificate={certificate ? { pdfUrl: certificate.pdfUrl } : null}
      userRole={userRole}
    />
  );
}
