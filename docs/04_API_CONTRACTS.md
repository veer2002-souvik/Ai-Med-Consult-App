# 🔌 API Contracts

> **Status:** 🟢 Phase 0 Complete  
> **Last Updated:** 2026-05-25

---

## Purpose

This document defines all API endpoints, request/response schemas, authentication requirements, and error handling conventions for both the Next.js API routes and the FastAPI ML service.

---

## Base URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend API | `/api/v1/*` | Next.js API routes |
| ML Service | `http://localhost:8000/api/v1/*` | FastAPI ML endpoints |

---

## Endpoints (Planned)

### Assessment Flow

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/assessments` | Optional | Create new assessment session |
| `POST` | `/api/v1/assessments/:id/upload` | Optional | Upload image for analysis |
| `GET` | `/api/v1/assessments/:id/results` | Required | Get assessment results (unblurred) |
| `GET` | `/api/v1/assessments/:id/preview` | Optional | Get blurred preview of results |

### ML Service

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/predict/acne` | API Key | Acne classification |
| `POST` | `/api/v1/predict/hair-fall` | API Key | Hair fall stage detection |
| `POST` | `/api/v1/predict/dark-circles` | API Key | Dark circles analysis |
| `POST` | `/api/v1/predict/dull-face` | API Key | Dull face detection |
| `POST` | `/api/v1/predict/yellow-teeth` | API Key | Yellow teeth analysis |
| `GET` | `/api/v1/health` | None | Health check |

### User

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/user/profile` | Required | Get user profile |
| `GET` | `/api/v1/user/history` | Required | Get assessment history |

---

## Response Format

```json
{
  "success": true,
  "data": {},
  "error": null,
  "timestamp": "2026-05-25T00:00:00Z"
}
```

---

## Error Codes

> *Detailed error code table will be added in Phase 4.*
