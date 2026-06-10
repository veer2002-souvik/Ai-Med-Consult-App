import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Get doctor record based on clerkId
    const doctor = await db.doctor.findUnique({
      where: { clerkId: userId }
    });

    if (!doctor) {
      return NextResponse.json({ success: false, error: "Doctor profile not found" }, { status: 404 });
    }

    // Fetch appointments for this specific doctor
    const appointments = await db.appointment.findMany({
      where: { doctorId: doctor.id },
      include: {
        user: true,
      },
      orderBy: { scheduledAt: "asc" }
    });

    return NextResponse.json({ success: true, data: appointments });
  } catch (error) {
    console.error("GET /api/doctor/appointments error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch appointments" }, { status: 500 });
  }
}
