# 📁 Project Structure

> **Status:** 🟢 Phase 0 Complete  
> **Last Updated:** 2026-05-25

---

## Purpose

This document defines the complete directory structure for MedConsult v2, covering the frontend, ML service, and documentation layers.

---

## Root Structure

```
med-consult-v2/
├── docs/                          # Project documentation
├── frontend/                      # Next.js 16 application
├── ml-service/                    # Python ML service
├── .env.example                   # Root environment template
├── .gitignore                     # Git ignore rules
└── README.md                      # Project README
```

## Frontend Structure

```
frontend/
├── public/
│   ├── logo.svg
│   └── problem-icons/
│       ├── acne.svg
│       ├── hair-fall.svg
│       ├── dark-circles.svg
│       ├── dull-face.svg
│       └── yellow-teeth.svg
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/
│   │   │   └── sign-up/[[...sign-up]]/
│   │   ├── assessment/
│   │   │   ├── [problem]/
│   │   │   └── results/[id]/
│   │   ├── dashboard/
│   │   └── api/
│   │       └── v1/
│   │
│   ├── components/
│   │   ├── ui/                    # Reusable UI primitives
│   │   ├── layout/                # Header, Footer, Sidebar
│   │   ├── assessment/            # Assessment flow components
│   │   └── results/               # Results display components
│   │
│   └── lib/
│       ├── utils.ts               # Utility functions
│       ├── supabase.ts            # Supabase client
│       ├── cloudinary.ts          # Cloudinary helpers
│       └── validations.ts         # Zod schemas
│
├── prisma/
│   └── schema.prisma
│
├── .env.local
├── .env.example
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## ML Service Structure

```
ml-service/
├── src/
│   ├── __init__.py
│   ├── config.py
│   ├── models/                    # Model architecture definitions
│   ├── data/                      # Data loading & preprocessing
│   └── training/                  # Training scripts
│
├── api/
│   ├── __init__.py
│   ├── main.py                    # FastAPI application entry
│   ├── routes/                    # API route handlers
│   ├── services/                  # Business logic
│   ├── schemas/                   # Pydantic schemas
│   └── middleware/                # Custom middleware
│
├── models/
│   ├── checkpoints/               # Trained model weights
│   ├── logs/                      # Training logs
│   └── metadata/                  # Model metadata & configs
│
├── data/
│   ├── raw/                       # Raw datasets
│   └── processed/                 # Preprocessed data
│
├── tests/                         # Test suite
├── requirements.txt
└── README.md
```

---

## Route Mapping

| Route | Page | Auth Required |
|-------|------|--------------|
| `/` | Landing page | No |
| `/assessment/[problem]` | Assessment upload & camera | No |
| `/assessment/results/[id]` | Results (blurred if not logged in) | No (blurred) / Yes (full) |
| `/sign-in` | Clerk sign-in | No |
| `/sign-up` | Clerk sign-up | No |
| `/dashboard` | User dashboard with history | Yes |
