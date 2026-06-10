"use client";

import { motion } from "framer-motion";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

const STEP_LABELS = ["Basic Info", "Lifestyle", "Medical History", "Upload"];

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = ((currentStep + 1) / totalSteps) * 100;

  // Gradient from blue → green as the form progresses
  const barColor =
    progress === 100
      ? "bg-success"
      : progress >= 75
        ? "bg-emerald-500"
        : progress >= 50
          ? "bg-accent"
          : "bg-primary";

  return (
    <div className="w-full mb-8">
      {/* Step counter */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-foreground">
          Step {currentStep + 1} of {totalSteps}
        </p>
        <p className="text-sm text-muted-foreground">
          {STEP_LABELS[currentStep]}
        </p>
      </div>

      {/* Background track */}
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        />
      </div>

      {/* Step dots */}
      <div className="flex justify-between mt-2">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
              i <= currentStep
                ? i === currentStep
                  ? "bg-primary ring-2 ring-primary/30"
                  : "bg-primary/60"
                : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
