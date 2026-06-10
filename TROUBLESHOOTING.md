# Troubleshooting Guide

This document lists common issues you might encounter while developing, building, or deploying MedConsult v2.

## 1. P2002 Unique Constraint Error (`clerkId`)
**Symptom:** When landing on the `/results` page after an assessment, the backend crashes with a `PrismaClientKnownRequestError: P2002 Unique constraint failed on the fields: ("clerkId")`.  
**Cause:** React 18 Strict Mode calls `useEffect` twice in rapid succession during development. This caused a race condition where the `link-user` API tried to create the same user twice simultaneously.  
**Solution:** This was fixed in Phase 5 by switching from `db.user.create` to `db.user.upsert`. Ensure you are running the latest codebase.

## 2. ML Service `ECONNREFUSED`
**Symptom:** Next.js throws an error `fetch failed ... code: 'ECONNREFUSED'` when submitting an assessment.  
**Cause:** The FastAPI ML Service is not running or is running on a different port than what the Next.js `ML_SERVICE_URL` environment variable expects.  
**Solution:** Ensure the Python service is running:
```bash
cd ml-service
python -m uvicorn api.main:app --port 8000 --reload
```
Ensure your `frontend/.env.local` has `ML_SERVICE_URL=http://localhost:8000`.

## 3. Next.js Build Error: `useSearchParams() should be wrapped in a suspense boundary`
**Symptom:** `npm run build` fails with a CSR bailout error on `/results`.  
**Cause:** In Next.js 13+ App Router, client components using `useSearchParams` must be wrapped in a `<Suspense>` boundary, or they will de-opt the entire page.  
**Solution:** Ensure the main export of the page wraps the content component in `<Suspense fallback={...}>`. This was patched in Phase 5.

## 4. Assessment Stuck on "Analyzing..."
**Symptom:** The loading spinner spins indefinitely, or fails after exactly 25 seconds.  
**Cause:** The `AbortSignal.timeout(25000)` in `/api/analyze/route.ts` killed the request because the ML service took too long to respond.  
**Solution:** 
- In development, the PyTorch model might be downloading or loading into VRAM on the first request. The second request will be faster.
- In production, ensure the ML Service is deployed on adequate hardware (minimum 4GB RAM, ideally with GPU support).

## 5. Cloudinary Image Upload Fails
**Symptom:** Assessment saves to DB, but `imageUrl` is empty.  
**Cause:** Missing or incorrect Cloudinary credentials in `.env.local`.  
**Solution:** Verify `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.

## 6. Doctor Dashboard Returns 403 / Redirects to Home
**Symptom:** You try to access `/doctor/dashboard` but are instantly kicked out.  
**Cause:** Your user account does not have the `DOCTOR` role in the PostgreSQL database.  
**Solution:** Open your database viewer (e.g., Supabase dashboard), find your user record in the `User` table, and change the `role` enum from `PATIENT` to `DOCTOR`.
