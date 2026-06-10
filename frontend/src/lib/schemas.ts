/**
 * SATTVA DENTALS — Assessment Zod Validation Schemas
 *
 * Multi-step form validation for the assessment questionnaire.
 * Uses Zod v4 for runtime type checking with user-friendly error messages.
 */

import { z } from "zod";

// ── Problem Type ──────────────────────────────────────────────
export const ProblemType = z.enum([
  "ACNE",
  "HAIR-FALL",
  "DARK-CIRCLES",
  "DULL-FACE",
  "YELLOW-TEETH",
]);

export type ProblemTypeValue = z.infer<typeof ProblemType>;

// ── Step 1: Basic Info ────────────────────────────────────────
export const BasicInfoSchema = z.object({
  age: z
    .number({ error: "Age is required" })
    .int("Age must be a whole number")
    .min(18, "You must be at least 18 years old")
    .max(100, "Age cannot exceed 100"),
  gender: z.enum(["male", "female", "other"], {
    error: "Please select your gender",
  }),
  problemType: ProblemType,
});

export type BasicInfoData = z.infer<typeof BasicInfoSchema>;

// ── Step 2: Lifestyle ─────────────────────────────────────────
export const LifestyleSchema = z.object({
  sleepHours: z
    .number({ error: "Sleep hours is required" })
    .min(0, "Sleep hours cannot be negative")
    .max(12, "Sleep hours cannot exceed 12"),
  stressLevel: z
    .number({ error: "Stress level is required" })
    .int()
    .min(0, "Stress level cannot be negative")
    .max(10, "Stress level cannot exceed 10"),
  waterIntake: z
    .number({ error: "Water intake is required" })
    .min(0, "Water intake cannot be negative")
    .max(10, "Water intake cannot exceed 10 liters"),
  exerciseFrequency: z
    .number({ error: "Exercise frequency is required" })
    .int()
    .min(0, "Exercise frequency cannot be negative")
    .max(7, "Exercise frequency cannot exceed 7 days"),
});

export type LifestyleData = z.infer<typeof LifestyleSchema>;

// ── Step 3: Medical History ───────────────────────────────────
export const MedicalHistorySchema = z.object({
  smoking: z.boolean({ error: "Please indicate smoking status" }),
  alcohol: z.boolean({ error: "Please indicate alcohol consumption" }),
  familySkinIssues: z.boolean({
    error: "Please indicate family skin history",
  }),
  familyHairIssues: z.boolean({
    error: "Please indicate family hair history",
  }),
  currentMedications: z.boolean({
    error: "Please indicate medication status",
  }),
  dietQuality: z
    .number({ error: "Please rate your diet quality" })
    .int()
    .min(1, "Diet quality must be at least 1")
    .max(5, "Diet quality cannot exceed 5"),
});

export type MedicalHistoryData = z.infer<typeof MedicalHistorySchema>;

// ── Step 4: Image Upload (validated client-side) ──────────────
export const ImageUploadSchema = z.object({
  image: z.instanceof(File, { error: "Please upload an image" }),
});

export type ImageUploadData = z.infer<typeof ImageUploadSchema>;

// ── Full Assessment Schema (all steps combined) ───────────────
export const FullAssessmentSchema = BasicInfoSchema
  .merge(LifestyleSchema)
  .merge(MedicalHistorySchema)
  .merge(ImageUploadSchema);

export type FullAssessmentData = z.infer<typeof FullAssessmentSchema>;

// ── Step schemas array (for per-step validation) ──────────────
export const StepSchemas = [
  BasicInfoSchema,
  LifestyleSchema,
  MedicalHistorySchema,
  ImageUploadSchema,
] as const;
