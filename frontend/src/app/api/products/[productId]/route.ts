/**
 * SATTVA DENTALS — GET /api/products/[productId]
 * Returns a single product by ID.
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(
    { success: status < 400, ...data, timestamp: new Date().toISOString() },
    { status }
  );
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;

    const product = await db.productRecommendation.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return jsonResponse({ error: "Product not found." }, 404);
    }

    // Fetch 3 related products (same problem type, different ID)
    const related = await db.productRecommendation.findMany({
      where: {
        problemType: product.problemType,
        id: { not: product.id },
      },
      orderBy: { priority: "desc" },
      take: 3,
    });

    return jsonResponse({ data: { product, related } });
  } catch (error) {
    console.error("GET /api/products/[productId] error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
