/**
 * SATTVA DENTALS — GET /api/doctor/queue
 *
 * Returns pending (or filtered by status) assessments for doctor review.
 * Auth: role=DOCTOR required.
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
    // ── Auth check: DOCTOR role ──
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

    // ── Optional status filter ──
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || "PENDING";

    // ── Fetch assessments ──
    const assessments = await db.assessment.findMany({
      where: {
        status: statusFilter as "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED",
        deletedAt: null,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        problemType: true,
        severity: true,
        confidence: true,
        createdAt: true,
        questionnaireData: true,
        mlResult: true,
        geminiReport: true,
        doctorNotes: true,
        reviewedAt: true,
        status: true,
      },
    });

    // ── Get counts ──
    const [pending, approved, rejected] = await Promise.all([
      db.assessment.count({ where: { status: "PENDING", deletedAt: null } }),
      db.assessment.count({ where: { status: "APPROVED", deletedAt: null } }),
      db.assessment.count({ where: { status: "REJECTED", deletedAt: null } }),
    ]);

    return jsonResponse({
      data: {
        assessments,
        counts: { pending, approved, rejected },
      },
    });
  } catch (error) {
    console.error("GET /api/doctor/queue error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
