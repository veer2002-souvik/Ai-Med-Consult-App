# MedConsult v2 — Frontend

> **Next.js 16 application with TypeScript, Tailwind CSS v4, and Clerk authentication**

## Setup

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Then fill in your credentials in .env.local

# Run development server
npm run dev
```

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Auth:** Clerk
- **Database ORM:** Prisma
- **Validation:** Zod
- **Theme:** next-themes (dark mode)
- **Images:** Cloudinary (next-cloudinary)

## Project Structure

```
src/
├── app/              # App Router pages and layouts
├── components/       # Reusable UI components
└── lib/              # Utilities, clients, and validations
```

## Key Feature

Users can take assessments **without authentication**. Results are rendered but **blurred until login** via Clerk.

---

**Last Updated:** 2026-05-25
