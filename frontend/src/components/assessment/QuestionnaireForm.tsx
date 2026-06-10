"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProgressBar } from "./ProgressBar";
import { ImageUpload } from "./ImageUpload";
import {
  BasicInfoSchema,
  LifestyleSchema,
  MedicalHistorySchema,
  ImageUploadSchema,
  type FullAssessmentData,
  type ProblemTypeValue,
} from "@/lib/schemas";
import { formatProblemName } from "@/lib/utils";

const TOTAL_STEPS = 4;

const STRESS_EMOJIS = ["😌", "🙂", "😐", "😟", "😣", "😰", "😤", "😡", "🤯", "😵", "💀"];
const DIET_LABELS = ["Very Poor", "Poor", "Average", "Good", "Excellent"];

interface QuestionnaireFormProps {
  problemType: ProblemTypeValue;
  onSubmit: (data: FullAssessmentData) => void;
  isSubmitting: boolean;
}

// ── Slider Field Component ─────────────────────────────────────
function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-sm font-semibold text-primary tabular-nums">
          {value}
          {unit && <span className="text-muted-foreground font-normal"> {unit}</span>}
          {suffix && <span className="ml-1">{suffix}</span>}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer accent-primary"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

// ── Toggle Field Component ─────────────────────────────────────
function ToggleField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-muted/40 border border-border">
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative w-12 h-7 rounded-full transition-colors duration-200 ${
          value ? "bg-primary" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            value ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

// ── Main Form Component ────────────────────────────────────────
export function QuestionnaireForm({
  problemType,
  onSubmit,
  isSubmitting,
}: QuestionnaireFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form state
  const [formData, setFormData] = useState({
    // Step 1
    age: 25,
    gender: "" as "male" | "female" | "other" | "",
    problemType: problemType,
    // Step 2
    sleepHours: 7,
    stressLevel: 3,
    waterIntake: 2,
    exerciseFrequency: 3,
    // Step 3
    smoking: false,
    alcohol: false,
    familySkinIssues: false,
    familyHairIssues: false,
    currentMedications: false,
    dietQuality: 3,
    // Step 4
    image: null as File | null,
  });

  const updateField = <K extends keyof typeof formData>(
    key: K,
    value: (typeof formData)[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // ── Per-step validation ──────────────────────────────────────
  const validateCurrentStep = (): boolean => {
    const schemas = [
      BasicInfoSchema,
      LifestyleSchema,
      MedicalHistorySchema,
      ImageUploadSchema,
    ];

    const stepData = [
      { age: formData.age, gender: formData.gender || undefined, problemType: formData.problemType },
      { sleepHours: formData.sleepHours, stressLevel: formData.stressLevel, waterIntake: formData.waterIntake, exerciseFrequency: formData.exerciseFrequency },
      { smoking: formData.smoking, alcohol: formData.alcohol, familySkinIssues: formData.familySkinIssues, familyHairIssues: formData.familyHairIssues, currentMedications: formData.currentMedications, dietQuality: formData.dietQuality },
      { image: formData.image },
    ];

    const result = schemas[currentStep].safeParse(stepData[currentStep]);

    if (!result.success) {
      const newErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path?.[0];
        if (key) newErrors[String(key)] = issue.message;
      }
      setErrors(newErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep() && currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setErrors({});
      setCurrentStep((s) => s - 1);
    }
  };

  const handleSubmit = () => {
    if (!validateCurrentStep()) return;

    onSubmit({
      age: formData.age,
      gender: formData.gender as "male" | "female" | "other",
      problemType: formData.problemType,
      sleepHours: formData.sleepHours,
      stressLevel: formData.stressLevel,
      waterIntake: formData.waterIntake,
      exerciseFrequency: formData.exerciseFrequency,
      smoking: formData.smoking,
      alcohol: formData.alcohol,
      familySkinIssues: formData.familySkinIssues,
      familyHairIssues: formData.familyHairIssues,
      currentMedications: formData.currentMedications,
      dietQuality: formData.dietQuality,
      image: formData.image!,
    });
  };

  // ── Animation variants ───────────────────────────────────────
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 200 : -200,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({
      x: direction > 0 ? -200 : 200,
      opacity: 0,
    }),
  };

  const [direction, setDirection] = useState(0);

  const goNext = () => {
    setDirection(1);
    handleNext();
  };

  const goPrev = () => {
    setDirection(-1);
    handlePrev();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <ProgressBar currentStep={currentStep} totalSteps={TOTAL_STEPS} />

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {/* ── Step 1: Basic Info ── */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Basic Information</h2>

                {/* Problem type (read-only) */}
                <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    Analyzing
                  </p>
                  <p className="font-semibold text-primary">
                    {formatProblemName(problemType)}
                  </p>
                </div>

                {/* Age */}
                <SliderField
                  label="Age"
                  value={formData.age}
                  min={18}
                  max={100}
                  unit="years"
                  onChange={(v) => updateField("age", v)}
                />
                {errors.age && (
                  <p className="text-sm text-error">{errors.age}</p>
                )}

                {/* Gender */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Gender</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["male", "female", "other"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => updateField("gender", g)}
                        className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                          formData.gender === g
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        {g.charAt(0).toUpperCase() + g.slice(1)}
                      </button>
                    ))}
                  </div>
                  {errors.gender && (
                    <p className="text-sm text-error">{errors.gender}</p>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 2: Lifestyle ── */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Lifestyle</h2>

                <SliderField
                  label="Sleep hours per night"
                  value={formData.sleepHours}
                  min={0}
                  max={12}
                  unit="hrs"
                  onChange={(v) => updateField("sleepHours", v)}
                />

                <SliderField
                  label="Stress level"
                  value={formData.stressLevel}
                  min={0}
                  max={10}
                  suffix={STRESS_EMOJIS[formData.stressLevel]}
                  onChange={(v) => updateField("stressLevel", v)}
                />

                <SliderField
                  label="Water intake per day"
                  value={formData.waterIntake}
                  min={0}
                  max={10}
                  step={0.5}
                  unit="L"
                  onChange={(v) => updateField("waterIntake", v)}
                />

                <SliderField
                  label="Exercise frequency per week"
                  value={formData.exerciseFrequency}
                  min={0}
                  max={7}
                  unit="days"
                  onChange={(v) => updateField("exerciseFrequency", v)}
                />
              </div>
            )}

            {/* ── Step 3: Medical History ── */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold">Medical History</h2>

                <ToggleField
                  label="Do you smoke?"
                  value={formData.smoking}
                  onChange={(v) => updateField("smoking", v)}
                />
                <ToggleField
                  label="Do you consume alcohol?"
                  value={formData.alcohol}
                  onChange={(v) => updateField("alcohol", v)}
                />
                <ToggleField
                  label="Family history of skin issues?"
                  value={formData.familySkinIssues}
                  onChange={(v) => updateField("familySkinIssues", v)}
                />
                <ToggleField
                  label="Family history of hair issues?"
                  value={formData.familyHairIssues}
                  onChange={(v) => updateField("familyHairIssues", v)}
                />
                <ToggleField
                  label="Currently on any medications?"
                  value={formData.currentMedications}
                  onChange={(v) => updateField("currentMedications", v)}
                />

                {/* Diet quality radio */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">
                    Diet quality (1-5)
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => updateField("dietQuality", n)}
                        className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-sm transition-all ${
                          formData.dietQuality === n
                            ? "border-primary bg-primary/10 text-primary font-semibold"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <span className="text-lg">{n}</span>
                        <span className="text-[10px] text-muted-foreground leading-tight">
                          {DIET_LABELS[n - 1]}
                        </span>
                      </button>
                    ))}
                  </div>
                  {errors.dietQuality && (
                    <p className="text-sm text-error">{errors.dietQuality}</p>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 4: Image Upload ── */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Upload Photo</h2>
                <p className="text-sm text-muted-foreground">
                  Upload a clear, close-up photo of your{" "}
                  {formatProblemName(problemType).toLowerCase()} concern for
                  our AI to analyze.
                </p>
                <ImageUpload
                  value={formData.image}
                  onChange={(file) => updateField("image", file)}
                  error={errors.image}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── Navigation Buttons ── */}
        <div className="flex justify-between mt-8 pt-6 border-t border-border">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentStep === 0}
            className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium transition-all hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentStep < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-medium transition-all hover:bg-primary-hover"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.image}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-medium transition-all hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Analyzing...
                </>
              ) : (
                "Submit Assessment"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
