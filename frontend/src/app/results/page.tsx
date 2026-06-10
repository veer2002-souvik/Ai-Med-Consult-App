"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { BlurredOverlay } from "@/components/results/BlurredOverlay";
import { SeverityBadge } from "@/components/results/SeverityBadge";
import { ProductCard } from "@/components/results/ProductCard";
import { ConditionBar } from "@/components/results/ConditionBar";
import Link from "next/link";
import Image from "next/image";

interface AssessmentData {
  id: string;
  problemType: string;
  status: string;
  imageUrl?: string;
  severity?: string;
  confidence?: number;
  mlResult?: {
    severity?: string;
    confidence?: number;
    report?: string;
    conditions?: { name: string; confidence: number; explanation?: string }[];
  };
  geminiReport?: string;
  recommendedProducts?: {
    id: string;
    name: string;
    description: string;
    category: string;
    price: number;
    imageUrl?: string;
    link?: string;
  }[];
  doctorNotes?: string;
  reviewedAt?: string;
  createdAt: string;
  isBlurred: boolean;
}

const PROBLEM_LABELS: Record<string, string> = {
  ACNE: "Acne Analysis",
  HAIR_FALL: "Hair Health Analysis",
  DARK_CIRCLES: "Dark Circles Analysis",
  DULL_FACE: "Skin Radiance Analysis",
  YELLOW_TEETH: "Teeth Health Analysis",
};

const PROBLEM_ICONS: Record<string, string> = {
  ACNE: "/problem-icons/acne.svg",
  HAIR_FALL: "/problem-icons/hair-fall.svg",
  DARK_CIRCLES: "/problem-icons/dark-circles.svg",
  DULL_FACE: "/problem-icons/dull-face.svg",
  YELLOW_TEETH: "/problem-icons/yellow-teeth.svg",
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function ResultsContent() {
  const searchParams = useSearchParams();
  const assessmentId = searchParams.get("id");
  const sessionId = searchParams.get("sessionId");
  const { user, isLoaded } = useUser();

  const [data, setData] = useState<AssessmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  // Fetch assessment data (with polling for PROCESSING status)
  useEffect(() => {
    if (!assessmentId) {
      setError("No assessment ID provided.");
      setLoading(false);
      return;
    }

    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    async function fetchAssessment() {
      try {
        const params = new URLSearchParams();
        if (sessionId) params.set("sessionId", sessionId);

        const res = await fetch(
          `/api/assessment/${assessmentId}?${params.toString()}`
        );
        const json = await res.json();

        if (cancelled) return;

        if (!res.ok || !json.success) {
          setError(json.error || "Failed to load results.");
          return;
        }

        setData(json.data);
        setLoading(false);

        // If still processing, poll every 5 seconds
        if (json.data.status === "PROCESSING") {
          setIsPolling(true);
          pollTimer = setTimeout(fetchAssessment, 5000);
        } else {
          setIsPolling(false);
        }
      } catch {
        if (!cancelled) {
          setError("Network error. Please try again.");
          setLoading(false);
        }
      }
    }

    fetchAssessment();

    return () => {
      cancelled = true;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [assessmentId, sessionId, user]);

  // Link user to assessment after login
  useEffect(() => {
    if (user && data && !data.isBlurred) return;
    if (!user || !assessmentId || !sessionId) return;

    async function linkUser() {
      try {
        await fetch(`/api/assessment/${assessmentId}/link-user`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        // Re-fetch to get unblurred data
        const params = new URLSearchParams();
        if (sessionId) params.set("sessionId", sessionId);
        const res = await fetch(
          `/api/assessment/${assessmentId}?${params.toString()}`
        );
        const json = await res.json();
        if (json.success) setData(json.data);
      } catch {
        // Silent fail — page will still show blurred
      }
    }

    linkUser();
  }, [user, assessmentId, sessionId, data]);

  // ── Loading State ──
  if (loading || !isLoaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Loading your results...</p>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-error/10">
            <svg className="h-8 w-8 text-error" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold">{error || "Something went wrong"}</h2>
          <Link href="/" className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary-hover">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // ── Processing State (ML service still running) ──
  if (data.status === "PROCESSING" || isPolling) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center max-w-md">
          {/* Pulsing AI icon */}
          <div className="relative mx-auto mb-6 h-24 w-24">
            <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" style={{ animationDuration: "2s" }} />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary/5 border-2 border-primary/20">
              <svg className="h-10 w-10 text-primary animate-pulse" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
              </svg>
            </div>
          </div>
          <h2 className="text-xl font-bold text-card-foreground">
            AI is analyzing your image...
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Our ML model is processing your photo and generating a personalized report.
            This typically takes 30-60 seconds.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
            <span className="ml-2">Processing</span>
          </div>
        </div>
      </div>
    );
  }

  const confidencePercent = data.confidence
    ? Math.round(data.confidence * 100)
    : 0;
  const severityLevel = data.severity?.toLowerCase() || "none";
  const showProducts =
    !data.isBlurred &&
    data.recommendedProducts &&
    data.recommendedProducts.length > 0 &&
    (severityLevel === "low" || severityLevel === "moderate" || severityLevel === "none");
  const showDoctorBooking =
    !data.isBlurred &&
    (severityLevel === "moderate" || severityLevel === "high" || severityLevel === "severe");

  const conditions: { name: string; confidence: number; explanation?: string }[] =
    data.mlResult?.conditions || [];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* ════════════════════════════════════════════
            SECTION 1: Header
            ════════════════════════════════════════════ */}
        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="flex items-start gap-4">
            {/* Problem icon */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Image
                src={PROBLEM_ICONS[data.problemType] || "/logo.svg"}
                alt={data.problemType}
                width={28}
                height={28}
                className="h-7 w-7"
              />
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold text-card-foreground">
                Your {PROBLEM_LABELS[data.problemType] || "Analysis"} Report
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <SeverityBadge severity={data.severity || "Pending"} size="lg" />
                <span className="text-sm text-muted-foreground">
                  Confidence: {confidencePercent}%
                </span>
                <span className="text-sm text-muted-foreground">
                  {new Date(data.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Basic recommendation always visible */}
          {data.severity && (
            <div className="mt-4 rounded-lg bg-muted/50 p-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-card-foreground">Recommendation: </span>
                {severityLevel === "low" || severityLevel === "none"
                  ? "Lifestyle improvements and basic skincare recommended."
                  : severityLevel === "moderate"
                  ? "Targeted treatment + consultation recommended."
                  : "Professional medical consultation strongly recommended."}
              </p>
            </div>
          )}
        </motion.div>

        {/* ════════════════════════════════════════════
            LOCKED SECTIONS (with blur overlay)
            ════════════════════════════════════════════ */}
        <div className="relative">
          {data.isBlurred && <BlurredOverlay />}

          <div
            className={`space-y-6 ${
              data.isBlurred ? "pointer-events-none select-none blur-md" : ""
            }`}
          >
            {/* ── SECTION 2: AI Report (LOCKED) ── */}
            <motion.div
              variants={fadeUp}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-3">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                <h2 className="text-lg font-bold text-card-foreground">
                  Detailed Root Cause Analysis
                </h2>
              </div>

              {data.geminiReport ? (
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {data.geminiReport}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  Detailed analysis of your skin condition including root causes, contributing factors, and a comprehensive breakdown of the AI findings.
                </p>
              )}

              {data.reviewedAt && (
                <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-3">
                  Reviewed by Dr. Priya Sharma, Dermatologist
                </p>
              )}
            </motion.div>

            {/* ── SECTION 3: Conditions Breakdown (LOCKED) ── */}
            <motion.div
              variants={fadeUp}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-4">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" />
                </svg>
                <h2 className="text-lg font-bold text-card-foreground">
                  Personalised Recovery Plan
                </h2>
              </div>

              {conditions.length > 0 ? (
                <div className="space-y-3">
                  {conditions.map((c, i) => (
                    <ConditionBar
                      key={i}
                      name={c.name}
                      confidence={c.confidence}
                      explanation={c.explanation}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Placeholder bars for blurred state */}
                  <ConditionBar name="Primary Condition" confidence={0.78} explanation="Primary detected condition with high confidence." />
                  <ConditionBar name="Secondary Factor" confidence={0.45} explanation="Contributing factor detected." />
                  <ConditionBar name="Lifestyle Impact" confidence={0.23} explanation="Minor lifestyle-related factor." />
                </div>
              )}
            </motion.div>

            {/* ── SECTION 4: Recommended Products (LOCKED) ── */}
            <motion.div
              variants={fadeUp}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-4">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                <h2 className="text-lg font-bold text-card-foreground">
                  Recommended Treatment Kit
                </h2>
              </div>

              {showProducts && data.recommendedProducts ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.recommendedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      name={product.name}
                      description={product.description}
                      category={product.category}
                      price={product.price}
                      imageUrl={product.imageUrl}
                      link={product.link}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  Personalised treatment products tailored to your specific condition and severity level.
                </p>
              )}
            </motion.div>

            {/* ── SECTION 5: Doctor Booking (LOCKED — fully clickable) ── */}
            <motion.div variants={fadeUp}>
              <Link
                href="/doctors"
                className="block rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:shadow-lg hover:border-primary/30 hover:bg-primary/[0.02] hover:scale-[1.01] cursor-pointer group"
              >
                <div className="flex items-center gap-2 mb-3">
                  <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                  </svg>
                  <h2 className="text-lg font-bold text-card-foreground">
                    {showDoctorBooking
                      ? severityLevel === "high" || severityLevel === "severe"
                        ? "We Recommend Consulting Our Specialists"
                        : "Consider Speaking With Our Specialists"
                      : "Doctor Consultation"}
                  </h2>
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  {showDoctorBooking
                    ? "Based on your assessment severity, we strongly recommend a consultation with our licensed specialists at SATTVA DENTALS."
                    : "Expert dermatologist consultation with personalised treatment plans and follow-up care."}
                </p>

                <span className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-primary-hover">
                  View All Doctors & Book Appointment
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            SECTION 6: Disclaimer (always visible)
            ════════════════════════════════════════════ */}
        <motion.div
          variants={fadeUp}
          className="rounded-xl border border-border bg-muted/30 p-4 text-center"
        >
          <p className="text-xs text-muted-foreground">
            This analysis is AI-assisted and reviewed by a licensed
            dermatologist. It is for informational purposes only and does not
            constitute medical advice. Please consult a healthcare professional
            for diagnosis and treatment.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="mt-4 text-muted-foreground">Loading your results...</p>
          </div>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
