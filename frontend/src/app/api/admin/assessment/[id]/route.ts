/**
 * SATTVA DENTALS — PATCH /api/doctor/assessment/[id]
 *
 * Doctor actions: APPROVE, REJECT, NEEDS_INFO, EDIT
 * Creates audit log for every action.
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

    const body = await req.json();
    const { action, editedReport, doctorNotes } = body;

    if (!action || !["APPROVE", "REJECT", "NEEDS_INFO"].includes(action)) {
      return jsonResponse({ error: "Invalid action." }, 400);
    }

    if (action === "REJECT" && !doctorNotes?.trim()) {
      return jsonResponse({ error: "Doctor notes are required for rejection." }, 400);
    }

    // ── Map action to status ──
    const statusMap: Record<string, string> = {
      APPROVE: "APPROVED",
      REJECT: "REJECTED",
      NEEDS_INFO: "NEEDS_INFO",
    };

    const updateData: Record<string, unknown> = {
      status: statusMap[action],
      reviewedAt: new Date(),
      reviewedBy: user.id,
    };

    if (doctorNotes) updateData.doctorNotes = doctorNotes;
    if (editedReport) updateData.geminiReport = editedReport;

    // ── Update assessment ──
    const updated = await db.assessment.update({
      where: { id },
      data: updateData,
    });

    // ── Create audit log ──
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: `DOCTOR_${action}`,
        entity: "Assessment",
        entityId: id,
        metadata: {
          previousStatus: "PENDING",
          newStatus: statusMap[action],
          doctorNotes: doctorNotes || null,
        },
      },
    });

    return jsonResponse({ data: updated });
  } catch (error) {
    console.error("PATCH /api/doctor/assessment/[id] error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
