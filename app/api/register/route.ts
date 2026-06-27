import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    const { userId, name, email, role } = await req.json();

    if (!userId || !email || !role) {
      return NextResponse.json(
        { error: "UserId, email, and role are required." },
        { status: 400 }
      );
    }

    const emailNormalized = email.toLowerCase().trim();
    const finalRole = role === "admin" ? "admin" : "student";

    // 1. Check if user already exists in database
    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      // 2. Create the user in Prisma database
      user = await prisma.user.create({
        data: {
          id: userId,
          name: name || null,
          email: emailNormalized,
          role: finalRole,
          password_hash: null, // Not needed with Clerk auth
        },
      });
      console.log(`[Register] Synced user ${userId} to database.`);
    }

    // 3. Update the user's role in Clerk public metadata
    // Clerk v5+ : clerkClient() is an async function
    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: finalRole,
      },
    });
    console.log(`[Register] Set Clerk role=${finalRole} for user ${userId}.`);

    return NextResponse.json(
      {
        message: "User registered and synced successfully.",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("[Register] Error:", error?.message || error);
    console.error("[Register] Stack:", error?.stack);
    return NextResponse.json(
      { error: error?.message || "An error occurred during registration sync." },
      { status: 500 }
    );
  }
}
