"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useCallback, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QuestionnaireForm } from "@/components/assessment/QuestionnaireForm";
import { submitAssessment, APIError } from "@/lib/api-client";
import { ProblemType, type FullAssessmentData, type ProblemTypeValue } from "@/lib/schemas";

function AssessmentFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const problemParam = searchParams.get("problem");

  // Validate problem type from URL
  const validProblem = ProblemType.safeParse(problemParam);

  if (!validProblem.success) {
    // Redirect to select page if no valid problem type
    router.replace("/assessment/select");
    return null;
  }

  const problemType = validProblem.data;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showAnalyzing, setShowAnalyzing] = useState(false);

  const handleSubmit = useCallback(
    async (data: FullAssessmentData) => {
      setIsSubmitting(true);
      setSubmitError(null);
      setShowAnalyzing(true);

      try {
        // Generate a session ID for anonymous users
        let sessionId = sessionStorage.getItem("mc_session_id");
        if (!sessionId) {
          sessionId = crypto.randomUUID();
          sessionStorage.setItem("mc_session_id", sessionId);
        }

        // Build FormData
        const formData = new FormData();
        formData.append("image", data.image);
        formData.append("sessionId", sessionId);

        // Append questionnaire as JSON
        const questionnaire = {
          problemType: data.problemType,
          age: data.age,
          gender: data.gender,
          sleepHours: data.sleepHours,
          stressLevel: data.stressLevel,
          waterIntake: data.waterIntake,
          exerciseFrequency: data.exerciseFrequency,
          smoking: data.smoking,
          alcohol: data.alcohol,
          familySkinIssues: data.familySkinIssues,
          familyHairIssues: data.familyHairIssues,
          currentMedications: data.currentMedications,
          dietQuality: data.dietQuality,
        };
        formData.append("questionnaire", JSON.stringify(questionnaire));

        const { assessmentId } = await submitAssessment(formData);

        // Success — navigate to results
        router.push(`/results?id=${assessmentId}&sessionId=${sessionId}`);
      } catch (error) {
        setShowAnalyzing(false);

        if (error instanceof APIError) {
          setSubmitError(error.message);
        } else {
          setSubmitError("An unexpected error occurred. Please try again.");
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [router]
  );

  return (
    <div className="flex-1 px-6 py-10 max-w-4xl mx-auto w-full">
      {/* Title */}
      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold">
          Tell us more about your{" "}
          <span className="text-primary">
            {problemType
              .split("-")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Answer a few quick questions so our AI can provide accurate analysis.
        </p>
      </motion.div>

      {/* Error alert */}
      <AnimatePresence>
        {submitError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 rounded-xl border border-error/30 bg-error/5 p-4 flex items-start gap-3"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-error flex-shrink-0 mt-0.5"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="text-sm font-medium text-error">{submitError}</p>
              <button
                onClick={() => setSubmitError(null)}
                className="mt-1 text-xs text-error/70 underline hover:text-error"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analyzing overlay */}
      <AnimatePresence>
        {showAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="flex flex-col items-center gap-6 p-10 rounded-2xl bg-card border border-border shadow-xl max-w-sm text-center"
            >
              {/* Animated spinner */}
              <div className="relative">
                <div className="w-16 h-16 border-4 border-muted rounded-full" />
                <div className="absolute inset-0 w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  Submitting your assessment...
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Uploading your image and data. You will be redirected to your results page shortly.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Questionnaire */}
      <QuestionnaireForm
        problemType={problemType}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default function AssessmentFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
        </div>
      }
    >
      <AssessmentFormContent />
    </Suspense>
  );
}
