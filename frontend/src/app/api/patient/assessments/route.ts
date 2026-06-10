/**
 * GET /api/patient/assessments
 * Returns all assessments for the currently signed-in patient.
 */

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Find the internal user ID from Clerk ID
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ success: true, data: [] });
    }

    const assessments = await db.assessment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        problemType: true,
        status: true,
        severity: true,
        confidence: true,
        imageUrl: true,
        createdAt: true,
        geminiReport: true,
      },
    });

    return NextResponse.json({ success: true, data: assessments });
  } catch (error) {
    console.error("GET /api/patient/assessments error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch assessments" }, { status: 500 });
  }
}
