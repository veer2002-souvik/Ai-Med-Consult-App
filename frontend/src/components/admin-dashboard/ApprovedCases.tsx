"use client";

import { useEffect, useState } from "react";
import { SeverityBadge } from "@/components/results/SeverityBadge";

interface ApprovedAssessment {
  id: string;
  problemType: string;
  severity: string | null;
  confidence: number | null;
  doctorNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export function ApprovedCases() {
  const [cases, setCases] = useState<ApprovedAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchApproved() {
      try {
        const res = await fetch("/api/admin/queue?status=APPROVED");
        const json = await res.json();
        if (json.success) {
          setCases(json.data.assessments || []);
        }
      } catch {
        // Silent fail
      } finally {
        setLoading(false);
      }
    }
    fetchApproved();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Approved Cases</h2>
        {[1, 2].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border p-5">
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="mt-3 h-3 w-1/2 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground mb-6">Approved Cases</h2>

      {cases.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
          <p className="text-muted-foreground">No approved cases yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-card-foreground capitalize">
                  {c.problemType.replace("_", " ").toLowerCase()}
                </span>
                <SeverityBadge severity={c.severity || "None"} size="sm" />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Reviewed: {c.reviewedAt ? new Date(c.reviewedAt).toLocaleString("en-IN") : "N/A"}
              </p>
              {c.doctorNotes && (
                <p className="mt-2 text-sm text-muted-foreground italic border-t border-border pt-2">
                  Notes: {c.doctorNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
