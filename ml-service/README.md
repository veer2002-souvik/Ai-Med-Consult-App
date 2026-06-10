# MedConsult v2 — ML Service

> **AI-powered diagnostic models for dermatology & trichology**

## Overview

This service hosts 5 deep learning models built with PyTorch, served via FastAPI:

| Model | Problem | Architecture |
|-------|---------|-------------|
| 1 | Acne Classification | ResNet-50 / EfficientNet |
| 2 | Hair Fall Detection (5 stages) | ResNet-50 / Custom CNN |
| 3 | Dark Circles Detection | EfficientNet-B0 |
| 4 | Dull Face Analysis | ResNet-34 |
| 5 | Yellow Teeth Detection | EfficientNet-B0 |

## Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn api.main:app --reload --host 0.0.0.0 --port 8000
```

## Project Structure

```
ml-service/
├── src/           # Model architectures, data processing, training
├── api/           # FastAPI application
├── models/        # Trained checkpoints, logs, metadata
├── data/          # Raw and processed datasets
├── tests/         # Test suite
└── requirements.txt
```

## API Docs

Once running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

**Last Updated:** 2026-05-25
