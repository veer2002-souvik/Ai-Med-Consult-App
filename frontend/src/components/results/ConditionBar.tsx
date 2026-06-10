"use client";

import { motion } from "framer-motion";

interface ConditionBarProps {
  name: string;
  confidence: number;
  explanation?: string;
}

export function ConditionBar({ name, confidence, explanation }: ConditionBarProps) {
  const percentage = Math.round(confidence * 100);

  // Color based on confidence level
  const barColor =
    percentage >= 70
      ? "bg-red-500"
      : percentage >= 40
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div className="rounded-lg border border-border bg-card/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-card-foreground">
          {name}
        </span>
        <span className="text-sm font-medium text-muted-foreground">
          {percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
          className={`h-full rounded-full ${barColor}`}
        />
      </div>

      {explanation && (
        <p className="mt-2 text-xs text-muted-foreground">{explanation}</p>
      )}
    </div>
  );
}
