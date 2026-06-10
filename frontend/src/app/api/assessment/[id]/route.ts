/**
 * SATTVA DENTALS — GET /api/assessment/[id]
 *
 * Returns assessment data with auth-gated blurring:
 * - NOT logged in → basic results (score, severity, recommendation) + locked premium sections
 * - Logged in + owns assessment → full unblurred results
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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    // ── Fetch assessment ──
    const assessment = await db.assessment.findUnique({
      where: { id, deletedAt: null },
      include: {
        recommendedProducts: true,
      },
    });

    if (!assessment) {
      return jsonResponse({ error: "Assessment not found." }, 404);
    }

    // ── Authorization check ──
    let hasAccess = false;

    // Check session-based access (anonymous users)
    if (sessionId && assessment.sessionId === sessionId) {
      hasAccess = true;
    }

    // Check auth-based access (logged-in users)
    let isLoggedIn = false;
    let dbUserId: string | null = null;
    try {
      const { userId: clerkUserId } = await auth();
      if (clerkUserId) {
        isLoggedIn = true;
        const user = await db.user.findUnique({
          where: { clerkId: clerkUserId },
        });
        if (user) {
          dbUserId = user.id;
          // Owner check
          if (assessment.userId && user.id === assessment.userId) {
            hasAccess = true;
          }
          // If user has session access and is logged in, they can claim ownership
          if (sessionId && assessment.sessionId === sessionId) {
            hasAccess = true;
          }
        }
      }
    } catch {
      // Auth check is optional
    }

    if (!hasAccess) {
      return jsonResponse(
        { error: "You do not have permission to view this assessment." },
        403
      );
    }

    // ── Auth-gated blurring ──
    // Logged-in users with access see everything
    // Anonymous users see basic results but premium sections are locked
    const isBlurred = !isLoggedIn;

    // Basic data always visible
    const responseData: Record<string, unknown> = {
      id: assessment.id,
      problemType: assessment.problemType,
      status: assessment.status,
      imageUrl: assessment.imageUrl,
      createdAt: assessment.createdAt,
      isBlurred,
    };

    // Basic results visible to everyone (the "teaser")
    responseData.severity = assessment.severity;
    responseData.confidence = assessment.confidence;

    if (!isBlurred && (assessment.status === "COMPLETED" || assessment.status === "APPROVED")) {
      // ── UNLOCKED: Full results for logged-in users ──
      responseData.mlResult = assessment.mlResult;
      responseData.geminiReport = assessment.geminiReport;
      responseData.recommendedProducts = assessment.recommendedProducts;
      responseData.questionnaireData = assessment.questionnaireData;
      responseData.doctorNotes = assessment.doctorNotes;
      responseData.reviewedAt = assessment.reviewedAt;
    } else {
      // ── LOCKED: Blurred premium sections ──
      responseData.mlResult = null;
      responseData.geminiReport = null;
      responseData.recommendedProducts = [];
      responseData.questionnaireData = null;
      responseData.doctorNotes = null;
      responseData.reviewedAt = null;
    }

    return jsonResponse({ data: responseData });
  } catch (error) {
    console.error("GET /api/assessment/[id] error:", error);
    return jsonResponse(
      { error: "Internal server error. Please try again." },
      500
    );
  }
}
