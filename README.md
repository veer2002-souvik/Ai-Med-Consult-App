<div align="center">
  <img src="./frontend/public/logo.svg" alt="SATTVA DENTALS" width="300" />
  <h1>SATTVA DENTALS — AI Medical Consultation Platform</h1>
  
  <p><strong>Professional Dental & Skin Consultation at Your Fingertips</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white" alt="PyTorch" />
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

<br />

A full-stack AI-powered medical consultation platform designed for dermatology and trichology clinics. It enables users to identify and assess common conditions through image analysis using deep learning models, providing instant professional insights, doctor review capabilities, and curated product recommendations.

---

## ✨ Key Features

* **🤖 AI-Powered Diagnosis**: Upload images for instant severity classification using custom PyTorch models.
* **🏥 Medical Conditions Supported**:
  * Acne Treatment Plan
  * Hair Loss Analysis
  * Eye Area Rejuvenation (Dark Circles)
  * Skin Brightening (Dull Face)
  * Teeth Whitening Assessment
* **👩‍⚕️ Doctor Dashboard**: A dedicated portal for specialists to review AI assessments, edit results, and approve treatment plans.
* **🛍️ Product Catalog**: An integrated store offering curated medical and cosmetic products matched to specific condition severities.
* **🔒 Secure Authentication**: Robust user management powered by Clerk.

---

## 🏗️ Architecture & Tech Stack

### Frontend Application (`/frontend`)
* **Framework**: Next.js 16 (App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS v4, Framer Motion
* **Database**: Supabase (PostgreSQL), Prisma ORM
* **Auth**: Clerk
* **Storage**: Cloudinary (Image handling)

### ML Backend Service (`/ml-service`)
* **Framework**: FastAPI
* **Machine Learning**: PyTorch, TorchVision
* **Server**: Uvicorn
* **AI Fallback/Reporting**: Google Gemini API

---

## 🚀 Quick Start Guide

### Prerequisites
* Node.js (v18+)
* Python (3.10+)
* Accounts on: Clerk, Supabase, Cloudinary, Gemini (API keys required)

### 1. Set Up the ML Service

```bash
cd ml-service
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env.local
# (Edit .env.local and add your GEMINI_API_KEY)

# Run the server
uvicorn api.main:app --reload --port 8000
```
*The ML API will be available at `http://localhost:8000`.*

### 2. Set Up the Frontend

```bash
cd frontend
npm install

# Create environment file
cp .env.example .env.local
# (Edit .env.local and add your Supabase, Clerk, and Cloudinary keys)

# Generate Prisma Client & push schema
npx prisma generate
npx prisma db push

# Start the development server
npm run dev
```
*The application will be available at `http://localhost:3000`.*

---

## 📂 Project Structure

```text
Ai-Med-Consult-App/
├── docs/               # Architecture diagrams, API contracts, prompts
├── frontend/           # Next.js web application
│   ├── prisma/         # Database schema
│   └── src/            # App router, components, and lib
├── ml-service/         # Python computer vision API
│   ├── src/models/     # PyTorch model definitions
│   └── api/            # FastAPI routes
├── DEPLOYMENT.md       # Vercel & Railway deployment guides
├── TROUBLESHOOTING.md  # Common issues and solutions
└── README.md
```

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).

<div align="center">
  <p>Built with ❤️ for better healthcare accessibility.</p>
</div>
