/**
 * SATTVA DENTALS — GET /api/doctor/appointments
 *
 * Returns appointments for the logged-in doctor.
 */

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(
    { success: status < 400, ...data, timestamp: new Date().toISOString() },
    { status }
  );
}

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    // Find doctor record
    const doctor = await db.doctor.findUnique({
      where: { clerkId: clerkUserId },
    });

    if (!doctor) {
      return jsonResponse({ data: [] });
    }

    const appointments = await db.appointment.findMany({
      where: { doctorId: doctor.id },
      orderBy: { scheduledAt: "asc" },
      include: {
        user: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    return jsonResponse({ data: appointments });
  } catch (error) {
    console.error("GET /api/doctor/appointments error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
