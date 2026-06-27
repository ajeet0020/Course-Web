import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin, ensureBucketExists } from "@/lib/supabase";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function POST(req: Request) {
  try {
    const { userId } = auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId } = await req.json();

    if (!courseId) {
      return NextResponse.json({ error: "courseId is required" }, { status: 400 });
    }

    const userName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.emailAddresses[0]?.emailAddress || "Student";

    // 1. Fetch course details and check progress
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { lessons: true },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const totalLessons = course.lessons.length;
    if (totalLessons === 0) {
      return NextResponse.json({ error: "Course has no lessons" }, { status: 400 });
    }

    const lessonIds = course.lessons.map((l) => l.id);
    const completedCount = await prisma.progress.count({
      where: {
        userId,
        lessonId: { in: lessonIds },
        isCompleted: true,
      },
    });

    const progressPercent = Math.round((completedCount / totalLessons) * 100);

    if (progressPercent < 70) {
      return NextResponse.json(
        { error: `Progress is ${progressPercent}%. You need at least 70% progress to claim a certificate.` },
        { status: 400 }
      );
    }

    // 2. Check if certificate already exists
    const existingCertificate = await prisma.certificate.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existingCertificate) {
      return NextResponse.json(existingCertificate);
    }

    // 3. Generate PDF Certificate using pdf-lib
    const pdfDoc = await PDFDocument.create();
    
    // Landscape A4 size in points (842 x 595)
    const page = pdfDoc.addPage([842, 595]);
    const { width, height } = page.getSize();

    // Load standard font
    const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontHelveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontTimesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

    // Draw Background colors (Dark Slate / Gold / White theme)
    // Draw outer border
    page.drawRectangle({
      x: 20,
      y: 20,
      width: width - 40,
      height: height - 40,
      borderColor: rgb(0.55, 0.42, 0.95), // Violet border
      borderWidth: 5,
    });

    // Draw inner gold border
    page.drawRectangle({
      x: 30,
      y: 30,
      width: width - 60,
      height: height - 60,
      borderColor: rgb(0.85, 0.65, 0.15), // Gold border
      borderWidth: 2,
    });

    // Add Decorative Corner Squares
    const corners = [
      { x: 25, y: 25 },
      { x: width - 45, y: 25 },
      { x: 25, y: height - 45 },
      { x: width - 45, y: height - 45 },
    ];
    corners.forEach((c) => {
      page.drawRectangle({
        x: c.x,
        y: c.y,
        width: 20,
        height: 20,
        color: rgb(0.85, 0.65, 0.15),
      });
    });

    // Helper function to draw centered text
    const drawCenteredText = (text: string, fontSize: number, y: number, color = rgb(0.1, 0.1, 0.1), isBold = false) => {
      const font = isBold ? fontHelveticaBold : fontHelvetica;
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      page.drawText(text, {
        x: (width - textWidth) / 2,
        y,
        size: fontSize,
        font,
        color,
      });
    };

    // Draw Certificate Texts
    drawCenteredText("CERTIFICATE OF COMPLETION", 36, 440, rgb(0.55, 0.42, 0.95), true);
    
    // Draw Sub-header
    const subheaderText = "This is proudly presented to";
    const subheaderWidth = fontTimesItalic.widthOfTextAtSize(subheaderText, 18);
    page.drawText(subheaderText, {
      x: (width - subheaderWidth) / 2,
      y: 380,
      size: 18,
      font: fontTimesItalic,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Draw User Name
    drawCenteredText(userName, 40, 310, rgb(0.1, 0.1, 0.1), true);

    // Draw gold line under name
    page.drawLine({
      start: { x: width / 2 - 150, y: 295 },
      end: { x: width / 2 + 150, y: 295 },
      color: rgb(0.85, 0.65, 0.15),
      thickness: 3,
    });

    // Draw Description
    drawCenteredText("for successfully completing the online course", 16, 250, rgb(0.4, 0.4, 0.4));
    
    // Draw Course Title
    drawCenteredText(course.title, 28, 200, rgb(0.15, 0.15, 0.25), true);

    // Draw Issue Date
    const issueDateStr = `Issued on: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })}`;
    drawCenteredText(issueDateStr, 14, 130, rgb(0.5, 0.5, 0.5));

    // Draw Signatures / Seals (Simulated)
    // Left: Instructor Signature placeholder
    page.drawLine({ start: { x: 100, y: 90 }, end: { x: 250, y: 90 }, color: rgb(0.6, 0.6, 0.6), thickness: 1 });
    page.drawText("Course Instructor", { x: 130, y: 75, size: 10, font: fontHelvetica, color: rgb(0.5, 0.5, 0.5) });

    // Right: Registrar Signature placeholder
    page.drawLine({ start: { x: width - 250, y: 90 }, end: { x: width - 100, y: 90 }, color: rgb(0.6, 0.6, 0.6), thickness: 1 });
    page.drawText("LMS Registrar", { x: width - 200, y: 75, size: 10, font: fontHelvetica, color: rgb(0.5, 0.5, 0.5) });

    // Save PDF to bytes
    const pdfBytes = await pdfDoc.save();

    // 4. Ensure Supabase storage bucket exists
    await ensureBucketExists();

    const fileName = `certificates/cert-${userId}-${courseId}.pdf`;

    // 5. Upload to Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from("lms-assets")
      .upload(fileName, Buffer.from(pdfBytes), {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("Certificate upload error:", uploadError);
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    // 6. Get Public URL
    const { data: urlData } = supabaseAdmin.storage
      .from("lms-assets")
      .getPublicUrl(fileName);

    // 7. Save to Database
    const certificate = await prisma.certificate.create({
      data: {
        userId,
        courseId,
        pdfUrl: urlData.publicUrl,
      },
    });

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error("Certificate generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
