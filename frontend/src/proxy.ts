import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/book(.*)",
]);

const isAdminRoute = createRouteMatcher([
  "/admin/(.*)",
  "/api/admin/(.*)",
]);

const isDoctorRoute = createRouteMatcher([
  "/doctor/(.*)",
  "/api/doctor/(.*)",
]);

// Public API routes that should NOT require auth
const isPublicApiRoute = createRouteMatcher([
  "/api/analyze",
  "/api/assessment/(.*)",
  "/api/clerk/webhook",
]);

export default clerkMiddleware(async (auth, req) => {
  const authObj = await auth();

  // Skip auth for public API routes
  if (isPublicApiRoute(req)) {
    return NextResponse.next();
  }

  // Handle protected routes
  if (isProtectedRoute(req) && !authObj.userId) {
    return authObj.redirectToSignIn();
  }

  const sessionClaims = authObj.sessionClaims as any;
  const role = sessionClaims?.metadata?.role || sessionClaims?.public_metadata?.role;

  // Handle admin-only routes (UI + API)
  if (isAdminRoute(req)) {
    if (!authObj.userId) {
      if (req.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
      }
      return authObj.redirectToSignIn();
    }
    if (role !== "ADMIN") {
      if (req.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ success: false, error: "Forbidden. Admin access required." }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Handle doctor-only routes (UI + API)
  if (isDoctorRoute(req)) {
    if (!authObj.userId) {
      if (req.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
      }
      return authObj.redirectToSignIn();
    }
    if (role !== "DOCTOR" && role !== "ADMIN") {
      if (req.nextUrl.pathname.startsWith("/api/")) {
        return NextResponse.json({ success: false, error: "Forbidden. Doctor access required." }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
