/**
 * SATTVA DENTALS — PATCH /api/assessment/[id]/link-user
 *
 * Links a session-based (anonymous) assessment to the now-logged-in user.
 * Called automatically when a user signs in on the results page.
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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { sessionId } = body;

    // ── Auth required ──
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    // ── Find or create user ──
    const user = await db.user.upsert({
      where: { clerkId: clerkUserId },
      update: {},
      create: {
        clerkId: clerkUserId,
        email: `${clerkUserId}@placeholder.com`, // Will be updated by webhook
        role: "PATIENT",
      },
    });

    // ── Find assessment ──
    const assessment = await db.assessment.findUnique({
      where: { id },
    });

    if (!assessment) {
      return jsonResponse({ error: "Assessment not found." }, 404);
    }

    // ── Verify session ownership ──
    if (sessionId && assessment.sessionId !== sessionId) {
      return jsonResponse({ error: "Session mismatch." }, 403);
    }

    // ── Link user if not already linked ──
    if (!assessment.userId) {
      await db.assessment.update({
        where: { id },
        data: { userId: user.id },
      });
    }

    return jsonResponse({ data: { linked: true } });
  } catch (error) {
    console.error("PATCH /api/assessment/[id]/link-user error:", error);
    return jsonResponse(
      { error: "Internal server error." },
      500
    );
  }
}
