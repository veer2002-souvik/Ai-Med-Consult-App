"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SeverityBadge } from "@/components/results/SeverityBadge";
import { ReviewPanel } from "./ReviewPanel";

interface QueueAssessment {
  id: string;
  problemType: string;
  severity: string | null;
  confidence: number | null;
  createdAt: string;
  questionnaireData: Record<string, unknown> | null;
  mlResult: Record<string, unknown> | null;
  geminiReport: string | null;
}

export function ReviewQueue() {
  const [assessments, setAssessments] = useState<QueueAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    fetchQueue();
  }, []);

  async function fetchQueue() {
    try {
      const res = await fetch("/api/admin/queue");
      const json = await res.json();
      if (json.success) {
        setAssessments(json.data.assessments || []);
        setCounts(json.data.counts || { pending: 0, approved: 0, rejected: 0 });
      }
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }

  function handleAction() {
    setSelectedId(null);
    fetchQueue(); // Refresh after doctor action
  }

  const selectedAssessment = assessments.find((a) => a.id === selectedId);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Pending Assessments</h2>
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border p-5">
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="mt-3 h-3 w-1/2 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Pending Assessments</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {counts.pending} pending &middot; {counts.approved} approved &middot; {counts.rejected} rejected
          </p>
        </div>
      </div>

      {assessments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
          <svg className="h-12 w-12 text-success" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <p className="mt-3 text-lg font-semibold text-foreground">No pending reviews</p>
          <p className="text-sm text-muted-foreground">You&apos;re all caught up!</p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {assessments.map((assessment) => (
              <motion.div
                key={assessment.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/30"
              >
                {/* Patient initials (anonymized) */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
                  PT
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-card-foreground capitalize">
                      {assessment.problemType.replace("_", " ").toLowerCase()}
                    </span>
                    <SeverityBadge severity={assessment.severity || "Pending"} size="sm" />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {new Date(assessment.createdAt).toLocaleString("en-IN")} &middot; Confidence: {assessment.confidence ? Math.round(assessment.confidence * 100) : 0}%
                  </p>
                </div>

                {/* Review button */}
                <button
                  onClick={() => setSelectedId(assessment.id)}
                  className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Review
                </button>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Review Panel (side sheet) */}
      <AnimatePresence>
        {selectedAssessment && (
          <ReviewPanel
            assessment={selectedAssessment}
            onClose={() => setSelectedId(null)}
            onAction={handleAction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
