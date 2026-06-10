/**
 * SATTVA DENTALS — GET /api/products
 *
 * Supports two modes:
 * 1. Browse all products: GET /api/products (returns paginated catalog)
 * 2. Fetch specific products: GET /api/products?ids=id1,id2,id3
 *
 * Optional filters:
 *   ?problemType=ACNE
 *   ?page=1&limit=20
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function jsonResponse(data: object, status = 200) {
  return NextResponse.json(
    { success: status < 400, ...data, timestamp: new Date().toISOString() },
    { status }
  );
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const idsParam = searchParams.get("ids");
    const problemType = searchParams.get("problemType");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));

    // Mode 1: Specific product IDs
    if (idsParam) {
      const ids = idsParam.split(",").map((id) => id.trim()).filter(Boolean);
      if (ids.length === 0) return jsonResponse({ data: [] });

      const products = await db.productRecommendation.findMany({
        where: { id: { in: ids } },
        orderBy: { priority: "desc" },
      });

      return jsonResponse({ data: products });
    }

    // Mode 2: Browse with filters
    const where: Record<string, unknown> = {};
    if (problemType) {
      where.problemType = problemType;
    }

    const [products, total] = await Promise.all([
      db.productRecommendation.findMany({
        where,
        orderBy: { priority: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.productRecommendation.count({ where }),
    ]);

    return jsonResponse({
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
}
