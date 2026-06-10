/**
 * SATTVA DENTALS — POST /api/analyze
 *
 * Receives multipart form data (image + questionnaire), uploads to Cloudinary,
 * creates an Assessment in the DB, and fires off the ML service call
 * asynchronously (fire-and-forget). Returns the assessmentId immediately
 * so the frontend can redirect to the results page and poll for completion.
 *
 * Auth: Optional (anonymous users get a sessionId)
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { ProblemType } from "@prisma/client";

// Map URL problem slugs to Prisma enum values
const PROBLEM_TYPE_MAP: Record<string, ProblemType> = {
  ACNE: ProblemType.ACNE,
  "HAIR-FALL": ProblemType.HAIR_FALL,
  "DARK-CIRCLES": ProblemType.DARK_CIRCLES,
  "DULL-FACE": ProblemType.DULL_FACE,
  "YELLOW-TEETH": ProblemType.YELLOW_TEETH,
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(
    { success: status < 400, ...data, timestamp: new Date().toISOString() },
    { status }
  );
}

/**
 * Fire-and-forget: calls the ML service in the background and updates the
 * assessment record when done. This function is NOT awaited by the main handler.
 */
async function callMLServiceInBackground(
  assessmentId: string,
  imageUrl: string,
  problemTypeSlug: string,
  questionnaire: Record<string, unknown>
) {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || "http://localhost:8000";
    const mlResponse = await fetch(`${mlServiceUrl}/api/v1/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.ML_SERVICE_API_KEY || "",
      },
      body: JSON.stringify({
        image_url: imageUrl,
        problem_type: problemTypeSlug,
        questionnaire,
      }),
      signal: AbortSignal.timeout(300000), // 5 min generous timeout for background
    });

    if (mlResponse.ok) {
      const mlResult = await mlResponse.json();

      const recommendedProductIds = Array.isArray(mlResult.recommendedProductIds)
        ? (mlResult.recommendedProductIds as string[])
        : [];

      await db.assessment.update({
        where: { id: assessmentId },
        data: {
          status: "COMPLETED",
          mlResult: mlResult as any,
          severity: (mlResult.severity as string) || null,
          confidence: (mlResult.confidence as number) || null,
          geminiReport: (mlResult.report as string) || null,
          ...(recommendedProductIds.length > 0 && {
            recommendedProducts: {
              connect: recommendedProductIds.map((id) => ({ id })),
            },
          }),
        },
      });
      console.log(`[ML Background] Assessment ${assessmentId} → COMPLETED`);
    } else {
      console.error(`[ML Background] ML service returned ${mlResponse.status}`);
      await db.assessment.update({
        where: { id: assessmentId },
        data: { status: "PENDING" },
      });
    }
  } catch (error) {
    console.error(`[ML Background] Assessment ${assessmentId} failed:`, error);
    await db.assessment.update({
      where: { id: assessmentId },
      data: { status: "PENDING" },
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    // ── Parse form data ──
    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;
    const questionnaireRaw = formData.get("questionnaire") as string | null;
    const sessionId = (formData.get("sessionId") as string) || crypto.randomUUID();

    // ── Validate image ──
    if (!imageFile) {
      return jsonResponse({ error: "Image is required." }, 400);
    }

    if (!ACCEPTED_TYPES.includes(imageFile.type)) {
      return jsonResponse(
        { error: "Invalid image format. Only JPEG and PNG are accepted." },
        400
      );
    }

    if (imageFile.size > MAX_IMAGE_SIZE) {
      return jsonResponse(
        { error: "Image is too large. Maximum size is 10MB." },
        413
      );
    }

    // ── Parse questionnaire ──
    if (!questionnaireRaw) {
      return jsonResponse({ error: "Questionnaire data is required." }, 400);
    }

    let questionnaire: any;
    try {
      questionnaire = JSON.parse(questionnaireRaw);
    } catch {
      return jsonResponse({ error: "Invalid questionnaire data format." }, 400);
    }

    // ── Validate problem type ──
    const problemTypeSlug = questionnaire.problemType as string;
    const problemType = PROBLEM_TYPE_MAP[problemTypeSlug?.toUpperCase()];

    if (!problemType) {
      return jsonResponse(
        { error: `Invalid problem type: ${problemTypeSlug}` },
        400
      );
    }

    // ── Check auth (optional) ──
    let userId: string | null = null;
    try {
      const { userId: clerkUserId } = await auth();
      if (clerkUserId) {
        const user = await db.user.findUnique({
          where: { clerkId: clerkUserId },
        });
        userId = user?.id || null;
      }
    } catch {
      // Auth is optional — continue without userId
    }

    // ── Upload image to Cloudinary ──
    let imageUrl = "";
    try {
      const arrayBuffer = await imageFile.arrayBuffer();
      const result = await uploadToCloudinary(arrayBuffer, imageFile.name);
      imageUrl = result.secure_url;
    } catch (error) {
      console.error("Cloudinary upload failed:", error);
      // Continue with empty URL — we'll still save the assessment
    }

    // ── Create assessment in DB (status = PROCESSING) ──
    const assessment = await db.assessment.create({
      data: {
        sessionId,
        userId,
        problemType,
        status: "PROCESSING",
        imageUrl,
        questionnaireData: questionnaire,
      },
    });

    // ── Fire off ML Service in background (NOT awaited) ──
    // This will update the assessment status to COMPLETED or PENDING when done.
    callMLServiceInBackground(
      assessment.id,
      imageUrl,
      problemTypeSlug,
      questionnaire
    );

    // ── Return immediately with assessmentId ──
    return jsonResponse({
      data: {
        assessmentId: assessment.id,
        status: "PROCESSING",
      },
    });
  } catch (error) {
    console.error("POST /api/analyze error:", error);
    return jsonResponse(
      { error: "Internal server error. Please try again." },
      500
    );
  }
}
