"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";

// ── Types ──
type PatientTab = "assessments" | "appointments" | "profile";

interface Assessment {
  id: string;
  problemType: string;
  status: string;
  severity: string | null;
  confidence: number | null;
  imageUrl: string | null;
  createdAt: string;
  geminiReport: string | null;
}

interface Appointment {
  id: string;
  scheduledAt: string;
  status: string;
  notes: string | null;
  meetingLink: string | null;
  doctor: {
    firstName: string;
    lastName: string;
    specialization: string;
    imageUrl: string | null;
  };
}

// ── Problem type display helpers ──
const PROBLEM_LABELS: Record<string, string> = {
  ACNE: "Acne",
  HAIR_FALL: "Hair Fall",
  DARK_CIRCLES: "Dark Circles",
  DULL_FACE: "Dull Face",
  YELLOW_TEETH: "Yellow Teeth",
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-warning/10 text-warning border-warning/20",
  PROCESSING: "bg-primary/10 text-primary border-primary/20",
  COMPLETED: "bg-success/10 text-success border-success/20",
  APPROVED: "bg-success/10 text-success border-success/20",
  REJECTED: "bg-error/10 text-error border-error/20",
  NEEDS_INFO: "bg-warning/10 text-warning border-warning/20",
  FAILED: "bg-error/10 text-error border-error/20",
  REQUESTED: "bg-warning/10 text-warning border-warning/20",
  CONFIRMED: "bg-primary/10 text-primary border-primary/20",
  CANCELLED: "bg-error/10 text-error border-error/20",
};

// ── Tab Button ──
function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
        active
          ? "bg-primary text-white shadow-md shadow-primary/20"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      {label}
      {count !== undefined && count > 0 && (
        <span
          className={`ml-1 rounded-full px-2 py-0.5 text-xs font-bold ${
            active ? "bg-white/20 text-white" : "bg-muted-foreground/10 text-muted-foreground"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ── My Assessments Tab ──
function MyAssessments() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/patient/assessments");
        const json = await res.json();
        if (json.success) setAssessments(json.data || []);
      } catch {
        /* empty */
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (assessments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-2xl bg-primary/5 p-6">
          <svg className="mx-auto h-14 w-14 text-primary/40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
          </svg>
        </div>
        <h3 className="mt-6 text-lg font-semibold">No assessments yet</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Take your first AI-powered skin or hair assessment to get personalized recommendations.
        </p>
        <Link
          href="/assessment/select"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white shadow transition-colors hover:bg-primary-hover"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Start Assessment
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {assessments.map((a) => (
        <div
          key={a.id}
          className="group flex items-center gap-5 rounded-xl border border-border bg-card p-5 transition-all hover:shadow-md"
        >
          {/* Problem type icon */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
            </svg>
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-card-foreground">
                {PROBLEM_LABELS[a.problemType] || a.problemType}
              </h3>
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[a.status] || "bg-muted text-muted-foreground"}`}>
                {a.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(a.createdAt).toLocaleDateString("en-IN", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
            {a.severity && (
              <p className="mt-1 text-sm text-muted-foreground">
                Severity: <span className="font-medium text-foreground">{a.severity}</span>
                {a.confidence && (
                  <span className="ml-2 text-xs">({Math.round(a.confidence * 100)}% confidence)</span>
                )}
              </p>
            )}
          </div>

          {/* View arrow */}
          <Link
            href={`/results?id=${a.id}`}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </Link>
        </div>
      ))}
    </div>
  );
}

// ── My Appointments Tab ──
function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/patient/appointments");
        const json = await res.json();
        if (json.success) setAppointments(json.data || []);
      } catch {
        /* empty */
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="rounded-2xl bg-secondary/5 p-6">
          <svg className="mx-auto h-14 w-14 text-secondary/40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
        </div>
        <h3 className="mt-6 text-lg font-semibold">No appointments yet</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Book a consultation with one of our expert doctors.
        </p>
        <Link
          href="/doctors"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-secondary px-6 py-2.5 text-sm font-medium text-white shadow transition-colors hover:bg-secondary/90"
        >
          Browse Doctors
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((apt) => (
        <div
          key={apt.id}
          className="flex items-center gap-5 rounded-xl border border-border bg-card p-5 transition-all hover:shadow-md"
        >
          {/* Doctor avatar */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-sm font-bold text-secondary">
            {apt.doctor.firstName[0]}
            {apt.doctor.lastName[0]}
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-card-foreground">
              Dr. {apt.doctor.firstName} {apt.doctor.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{apt.doctor.specialization}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {new Date(apt.scheduledAt).toLocaleDateString("en-IN", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}{" "}
              at{" "}
              {new Date(apt.scheduledAt).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {/* Status */}
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
              STATUS_COLORS[apt.status] || "bg-muted text-muted-foreground"
            }`}
          >
            {apt.status}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── My Profile Tab ──
function MyProfile() {
  const { user } = useUser();

  return (
    <div className="max-w-2xl">
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
            {user?.firstName?.[0] || "U"}
            {user?.lastName?.[0] || ""}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {user?.firstName} {user?.lastName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {user?.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 border-t border-border pt-6">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Account Type
            </label>
            <p className="mt-1 text-sm font-medium">Patient</p>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Member Since
            </label>
            <p className="mt-1 text-sm font-medium">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──
export default function PatientDashboardPage() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<PatientTab>("assessments");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {user?.firstName || "there"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          View your assessment history, appointments, and profile.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-8 flex gap-2 overflow-x-auto rounded-xl bg-muted/50 p-1.5">
        <TabButton
          active={activeTab === "assessments"}
          onClick={() => setActiveTab("assessments")}
          label="My Assessments"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
            </svg>
          }
        />
        <TabButton
          active={activeTab === "appointments"}
          onClick={() => setActiveTab("appointments")}
          label="My Appointments"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
            </svg>
          }
        />
        <TabButton
          active={activeTab === "profile"}
          onClick={() => setActiveTab("profile")}
          label="Profile"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
          }
        />
      </div>

      {/* Tab Content */}
      {activeTab === "assessments" && <MyAssessments />}
      {activeTab === "appointments" && <MyAppointments />}
      {activeTab === "profile" && <MyProfile />}
    </div>
  );
}
