/**
 * SATTVA DENTALS — Clerk Webhook Handler
 *
 * POST /api/clerk/webhook
 *
 * Listens for Clerk webhook events (user.created, user.updated)
 * and syncs user data to the Prisma/Supabase database.
 *
 * Validates webhook signature using Svix headers.
 */

import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { db } from "@/lib/db";

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{ email_address: string }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string | null;
    public_metadata: Record<string, unknown>;
  };
}

export async function POST(req: NextRequest) {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      console.error("CLERK_WEBHOOK_SECRET is not set.");
      return NextResponse.json(
        { error: "Server configuration error." },
        { status: 500 }
      );
    }

    // ── Verify webhook signature ──
    const svixId = req.headers.get("svix-id");
    const svixTimestamp = req.headers.get("svix-timestamp");
    const svixSignature = req.headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json(
        { error: "Missing webhook signature headers." },
        { status: 400 }
      );
    }

    const body = await req.text();
    const wh = new Webhook(WEBHOOK_SECRET);

    let event: ClerkWebhookEvent;
    try {
      event = wh.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as ClerkWebhookEvent;
    } catch {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    // ── Handle events ──
    const { type, data } = event;
    const primaryEmail = data.email_addresses?.[0]?.email_address;

    if (type === "user.created") {
      await db.user.create({
        data: {
          clerkId: data.id,
          email: primaryEmail,
          firstName: data.first_name,
          lastName: data.last_name,
          imageUrl: data.image_url,
          role: (data.public_metadata?.role as "PATIENT" | "DOCTOR" | "ADMIN") || "PATIENT",
        },
      });

      console.log(`[Clerk Webhook] User created: ${data.id}`);
    }

    if (type === "user.updated") {
      await db.user.upsert({
        where: { clerkId: data.id },
        update: {
          email: primaryEmail,
          firstName: data.first_name,
          lastName: data.last_name,
          imageUrl: data.image_url,
        },
        create: {
          clerkId: data.id,
          email: primaryEmail,
          firstName: data.first_name,
          lastName: data.last_name,
          imageUrl: data.image_url,
          role: "PATIENT",
        },
      });

      console.log(`[Clerk Webhook] User updated: ${data.id}`);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Clerk webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
