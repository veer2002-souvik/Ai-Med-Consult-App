"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SeverityBadge } from "@/components/results/SeverityBadge";
import { ConditionBar } from "@/components/results/ConditionBar";

interface ReviewPanelProps {
  assessment: {
    id: string;
    problemType: string;
    severity: string | null;
    confidence: number | null;
    questionnaireData: Record<string, unknown> | null;
    mlResult: Record<string, unknown> | null;
    geminiReport: string | null;
  };
  onClose: () => void;
  onAction: () => void;
}

export function ReviewPanel({ assessment, onClose, onAction }: ReviewPanelProps) {
  const [doctorNotes, setDoctorNotes] = useState("");
  const [editedReport, setEditedReport] = useState(assessment.geminiReport || "");
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function handleAction(action: string) {
    if (action === "REJECT" && !doctorNotes.trim()) {
      setToast("Doctor notes are required for rejection.");
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/assessment/${assessment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          doctorNotes: doctorNotes || undefined,
          editedReport: isEditing ? editedReport : undefined,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setToast(`Assessment ${action.toLowerCase()}ed successfully!`);
        setTimeout(() => {
          setToast(null);
          onAction();
        }, 1500);
      } else {
        setToast(json.error || "Action failed.");
        setTimeout(() => setToast(null), 3000);
      }
    } catch {
      setToast("Network error.");
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSubmitting(false);
    }
  }

  const conditions = (assessment.mlResult as { conditions?: { name: string; confidence: number; explanation?: string }[] })?.conditions || [];
  const questionnaire = assessment.questionnaireData || {};

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
      />

      {/* Panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-border bg-card shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-lg font-bold text-card-foreground">Assessment Review</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-card-foreground"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: AI Results Summary */}
          <section>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              AI Results Summary
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Severity:</span>
                <SeverityBadge severity={assessment.severity || "Pending"} />
              </div>
              <div className="text-sm text-muted-foreground">
                Confidence: {assessment.confidence ? Math.round(assessment.confidence * 100) : 0}%
              </div>

              {conditions.length > 0 && (
                <div className="space-y-2 mt-2">
                  {conditions.map((c, i) => (
                    <ConditionBar key={i} name={c.name} confidence={c.confidence} explanation={c.explanation} />
                  ))}
                </div>
              )}

              {/* Editable report */}
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-muted-foreground">AI Report</span>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-xs text-primary hover:underline"
                  >
                    {isEditing ? "Cancel Edit" : "Edit Report"}
                  </button>
                </div>
                {isEditing ? (
                  <textarea
                    value={editedReport}
                    onChange={(e) => setEditedReport(e.target.value)}
                    rows={6}
                    className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {assessment.geminiReport || "No report generated."}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Questionnaire Data */}
          <section>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Questionnaire Data
            </h4>
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(questionnaire).map(([key, value]) => (
                    <tr key={key} className="border-b border-border last:border-0">
                      <td className="px-3 py-2 font-medium text-card-foreground capitalize bg-muted/30">
                        {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {String(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Doctor Notes */}
          <section>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Doctor Notes
            </h4>
            <textarea
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="Add your notes here..."
              rows={4}
              className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </section>
        </div>

        {/* Action buttons */}
        <div className="border-t border-border p-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleAction("APPROVE")}
              disabled={submitting}
              className="rounded-lg bg-success px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-success/90 disabled:opacity-50"
            >
              {isEditing ? "Edit & Approve" : "Approve as-is"}
            </button>
            <button
              onClick={() => handleAction("NEEDS_INFO")}
              disabled={submitting}
              className="rounded-lg border border-warning bg-warning/10 px-4 py-2.5 text-sm font-semibold text-warning transition-colors hover:bg-warning/20 disabled:opacity-50"
            >
              Request More Info
            </button>
          </div>
          <button
            onClick={() => handleAction("REJECT")}
            disabled={submitting}
            className="w-full rounded-lg border border-error bg-error/10 px-4 py-2.5 text-sm font-semibold text-error transition-colors hover:bg-error/20 disabled:opacity-50"
          >
            Reject
          </button>
        </div>

        {/* Toast */}
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-4 right-4 rounded-lg bg-foreground px-4 py-3 text-center text-sm font-medium text-background shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </motion.div>
    </>
  );
}
