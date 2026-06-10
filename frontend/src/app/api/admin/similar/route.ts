/**
 * SATTVA DENTALS — GET /api/doctor/similar?assessmentId=xxx&topK=3
 *
 * Returns similar past cases for a given assessment.
 * Falls back to empty array if ML service is unavailable.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(
    { success: status < 400, ...data, timestamp: new Date().toISOString() },
    { status }
  );
}

export async function GET(req: NextRequest) {
  try {
    // ── Auth check ──
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    const user = await db.user.findUnique({
      where: { clerkId: clerkUserId },
    });

    if (!user || user.role !== "DOCTOR") {
      return jsonResponse({ error: "Doctor access required." }, 403);
    }

    const { searchParams } = new URL(req.url);
    const assessmentId = searchParams.get("assessmentId");
    const topK = parseInt(searchParams.get("topK") || "3", 10);

    if (!assessmentId) {
      return jsonResponse({ error: "assessmentId is required." }, 400);
    }

    // ── Get the assessment to find its problem type ──
    const assessment = await db.assessment.findUnique({
      where: { id: assessmentId },
      select: { problemType: true, severity: true },
    });

    if (!assessment) {
      return jsonResponse({ error: "Assessment not found." }, 404);
    }

    // ── Find similar approved cases (same problem type) ──
    const similar = await db.assessment.findMany({
      where: {
        problemType: assessment.problemType,
        status: "APPROVED",
        id: { not: assessmentId },
        deletedAt: null,
      },
      orderBy: { createdAt: "desc" },
      take: topK,
      select: {
        id: true,
        severity: true,
        confidence: true,
        problemType: true,
        doctorNotes: true,
        reviewedAt: true,
      },
    });

    return jsonResponse({ data: similar });
  } catch (error) {
    console.error("GET /api/doctor/similar error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
