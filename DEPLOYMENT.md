# Deployment Guide for MedConsult v2

This guide outlines how to take the MedConsult v2 MVP from your local machine to a production environment. The architecture consists of a Next.js 16 frontend, a Supabase PostgreSQL database, Clerk for auth, Cloudinary for images, and a FastAPI (PyTorch) ML Service.

---

## 1. Database (Supabase)

Your database is currently hosted on Supabase in the Cloud.

### Preparing for Production
1. Go to your Supabase project dashboard.
2. Ensure you have backups enabled (found under Database -> Backups).
3. If you make future changes to the Prisma schema, run:
   ```bash
   npx prisma db push
   ```
   Or for production migrations:
   ```bash
   npx prisma migrate deploy
   ```

---

## 2. ML Service (FastAPI)

The ML service is best deployed on a platform that supports Docker and PyTorch (e.g., Railway, Render, or AWS Lambda with Container Image support).

### Railway Deployment (Recommended)
1. Ensure your `ml-service` folder has a `requirements.txt` and `Procfile` (or `railway.json`).
   - `Procfile` content: `web: uvicorn api.main:app --host 0.0.0.0 --port $PORT`
2. Connect your GitHub repository to Railway.
3. Set the Root Directory to `/ml-service`.
4. Railway will automatically detect Python and build the environment.
5. Provide the necessary environment variables (e.g., `API_KEY` for securing the `/predict` route).

---

## 3. Frontend (Vercel)

Next.js apps are best deployed on Vercel.

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com) and import the repository.
3. Set the Framework Preset to **Next.js**.
4. Set the Root Directory to `frontend`.

### Environment Variables Checklist
In the Vercel Dashboard, go to Settings -> Environment Variables, and add the following:

**Clerk Auth:**
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` (/sign-in)
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL` (/sign-up)
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` (/dashboard)
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` (/dashboard)

**Supabase DB:**
- `DATABASE_URL` (Use the connection pooling URL if deploying to Vercel Serverless)
- `DIRECT_URL` (Direct connection URL)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

**Cloudinary:**
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

**ML Service:**
- `ML_SERVICE_URL` (The public URL of your deployed FastAPI app, e.g., `https://my-ml-service.up.railway.app`)
- `ML_SERVICE_API_KEY` (The secret key to authenticate your frontend with the ML backend)

**Fallback/App:**
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_APP_URL` (The public URL of your Vercel deployment)

5. Click **Deploy**.

---

## 4. Post-Deployment Verification

1. **Auth Test:** Try logging in and creating an account on the live URL.
2. **Assessment Test:** Submit an image and questionnaire.
3. Verify that the Next.js API correctly calls the remote `ML_SERVICE_URL` and that results load within 30 seconds.
4. **Doctor Dashboard:** Log in with an account that has the `DOCTOR` role in the database, and verify the `/doctor/dashboard` route is accessible.
