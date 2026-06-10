# 🧰 Tech Stack

> **Status:** 🟢 Phase 0 Complete  
> **Last Updated:** 2026-05-25

---

## Purpose

Comprehensive reference of all technologies, libraries, and services used in MedConsult v2, along with version requirements and justification for each choice.

---

## Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16.x | React framework with App Router, server components |
| React | 18.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Utility-first CSS framework |
| Framer Motion | Latest | Animations and transitions |
| @clerk/nextjs | Latest | Authentication integration |
| next-themes | Latest | Dark mode support |
| Zod | Latest | Runtime schema validation |

## Backend (ML Service)

| Technology | Version | Purpose |
|-----------|---------|---------|
| Python | ≥ 3.10 | ML service runtime |
| FastAPI | ≥ 0.100.0 | REST API framework |
| PyTorch | ≥ 2.0.0 | Deep learning framework |
| torchvision | ≥ 0.15.0 | Image processing & pretrained models |
| Uvicorn | ≥ 0.23.0 | ASGI server |
| Pillow | ≥ 10.0.0 | Image manipulation |
| scikit-learn | ≥ 1.3.0 | Model evaluation metrics |
| Albumentations | Latest | Image augmentation pipeline |

## Infrastructure & Services

| Service | Purpose |
|---------|---------|
| Supabase | PostgreSQL database + pgvector for embeddings |
| Clerk | User authentication & session management |
| Cloudinary | Image upload, transformation, and CDN |
| Gemini API | AI fallback for analysis when ML models are unavailable |

## Development Tools

| Tool | Purpose |
|------|---------|
| Prisma | Database ORM & migrations |
| ESLint | Code linting |
| dotenv | Environment variable management |
| Kaggle CLI | Dataset acquisition |
