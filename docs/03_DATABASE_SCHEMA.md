# 🗄️ Database Schema

> **Status:** 🟢 Phase 0 Complete  
> **Last Updated:** 2026-05-25

---

## Purpose

This document defines the complete database schema for MedConsult v2, including all tables, relationships, indexes, and RLS policies for Supabase (PostgreSQL + pgvector).

---

## Tables (Planned)

### Core Tables
- **users** — Synced from Clerk, stores user profile data
- **assessments** — Individual assessment sessions
- **assessment_results** — ML model predictions and scores
- **assessment_images** — Uploaded images linked to assessments

### Reference Tables
- **problems** — The 5 problem types (acne, hair-fall, dark-circles, dull-face, yellow-teeth)
- **severity_levels** — Severity classifications per problem
- **recommendations** — Treatment recommendations per severity

### Analytics Tables
- **session_analytics** — Anonymous usage tracking
- **model_performance** — ML model accuracy tracking

---

## Key Design Decisions

1. **pgvector** — Used for image embedding similarity search
2. **RLS Policies** — Row-level security to ensure users only access their own data
3. **Soft Deletes** — All core tables use `deleted_at` timestamp instead of hard deletes
4. **UUID Primary Keys** — All tables use UUID v4 for primary keys

---

## Schema Details

> *Detailed CREATE TABLE statements and Prisma schema will be added in Phase 1.*
