/**
 * GET /api/patient/appointments
 * Returns all appointments for the currently signed-in patient.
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

    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ success: true, data: [] });
    }

    const appointments = await db.appointment.findMany({
      where: { userId: user.id },
      include: {
        doctor: {
          select: {
            firstName: true,
            lastName: true,
            specialization: true,
            imageUrl: true,
          },
        },
      },
      orderBy: { scheduledAt: "desc" },
    });

    return NextResponse.json({ success: true, data: appointments });
  } catch (error) {
    console.error("GET /api/patient/appointments error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch appointments" }, { status: 500 });
  }
}
