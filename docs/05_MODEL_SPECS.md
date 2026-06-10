# 🧠 Model Specifications

> **Status:** 🟢 Phase 0 Complete  
> **Last Updated:** 2026-05-25

---

## Purpose

This document details the machine learning model architectures, training configurations, dataset requirements, and performance benchmarks for each of the 5 diagnostic models in MedConsult v2.

---

## Models Overview

| # | Model | Task | Classes | Architecture (Planned) |
|---|-------|------|---------|----------------------|
| 1 | Acne Classifier | Binary/Multi-class | Severity levels (mild, moderate, severe) | ResNet-50 / EfficientNet |
| 2 | Hair Fall Detector | Multi-class | 5 stages (Norwood scale) | ResNet-50 / Custom CNN |
| 3 | Dark Circles Detector | Binary/Multi-class | Severity levels | EfficientNet-B0 |
| 4 | Dull Face Analyzer | Binary/Multi-class | Severity levels | ResNet-34 |
| 5 | Yellow Teeth Detector | Binary/Multi-class | Severity levels | EfficientNet-B0 |

---

## Training Pipeline

1. **Data Collection** — Kaggle datasets + curated medical images
2. **Preprocessing** — Resize, normalize, augment (Albumentations)
3. **Training** — Transfer learning with PyTorch, fine-tuned on domain data
4. **Evaluation** — Accuracy, F1-score, confusion matrix, ROC-AUC
5. **Export** — `.pt` checkpoint files for inference

---

## Input Specifications

| Parameter | Value |
|-----------|-------|
| Input Size | 224 × 224 × 3 |
| Color Space | RGB |
| Normalization | ImageNet mean/std |
| File Formats | JPEG, PNG, WebP |
| Max File Size | 10 MB |

---

## Performance Targets

| Model | Target Accuracy | Target F1 |
|-------|----------------|-----------|
| Acne | ≥ 85% | ≥ 0.83 |
| Hair Fall | ≥ 80% | ≥ 0.78 |
| Dark Circles | ≥ 85% | ≥ 0.83 |
| Dull Face | ≥ 80% | ≥ 0.78 |
| Yellow Teeth | ≥ 85% | ≥ 0.83 |

---

## Detailed Specs

> *Hyperparameters, augmentation configs, and dataset details will be added in Phase 3.*
