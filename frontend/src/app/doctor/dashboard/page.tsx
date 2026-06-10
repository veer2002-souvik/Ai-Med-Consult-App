"use client";

import { useState, useEffect } from "react";
import { useUser, SignOutButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

// ── Types ──
type DoctorTab = "appointments" | "patients" | "profile";

interface Appointment {
  id: string;
  scheduledAt: string;
  status: string;
  notes: string | null;
  meetingLink: string | null;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    imageUrl: string | null;
  };
}

// ── Sidebar Component ──
function DoctorSidebar({
  activeTab,
  onTabChange,
}: {
  activeTab: DoctorTab;
  onTabChange: (tab: DoctorTab) => void;
}) {
  const { user } = useUser();

  const NAV_ITEMS: { id: DoctorTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "appointments",
      label: "My Appointments",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
      ),
    },
    {
      id: "patients",
      label: "My Patients",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Profile & Settings",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/">
          <Image src="/logo.svg" alt="SATTVA DENTALS" width={120} height={36} />
        </Link>
      </div>

      {/* Doctor profile */}
      <div className="border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10 text-sm font-bold text-secondary">
            {user?.firstName?.[0] || "D"}
            {user?.lastName?.[0] || "R"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-card-foreground">
              Dr. {user?.firstName} {user?.lastName}
            </p>
            <span className="inline-flex items-center rounded-full bg-secondary/10 px-2 py-0.5 text-xs font-medium text-secondary">
              Doctor
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === item.id
                ? "bg-secondary/10 text-secondary"
                : "text-muted-foreground hover:bg-muted hover:text-card-foreground"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Sign out */}
      <div className="border-t border-border p-3">
        <SignOutButton>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-error/10 hover:text-error">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
            </svg>
            Sign Out
          </button>
        </SignOutButton>
      </div>
    </aside>
  );
}

// ── My Appointments Tab ──
function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/doctor/appointments");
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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <svg className="h-16 w-16 text-muted-foreground/30" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
        <h3 className="mt-4 text-lg font-semibold">No appointments yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          When patients book consultations with you, they will appear here.
        </p>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    REQUESTED: "bg-warning/10 text-warning",
    CONFIRMED: "bg-primary/10 text-primary",
    COMPLETED: "bg-success/10 text-success",
    CANCELLED: "bg-error/10 text-error",
  };

  return (
    <div>
      <h2 className="text-2xl font-bold">My Appointments</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage consultations booked by your patients.
      </p>
      <div className="mt-6 space-y-4">
        {appointments.map((apt) => (
          <div
            key={apt.id}
            className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
          >
            {/* Patient avatar */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-bold text-muted-foreground">
              {apt.user.firstName?.[0] || "?"}
              {apt.user.lastName?.[0] || ""}
            </div>

            {/* Details */}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-card-foreground">
                {apt.user.firstName} {apt.user.lastName}
              </p>
              <p className="text-xs text-muted-foreground">{apt.user.email}</p>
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

            {/* Status badge */}
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                statusColors[apt.status] || "bg-muted text-muted-foreground"
              }`}
            >
              {apt.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── My Patients Tab ──
function MyPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/doctor/appointments");
        const json = await res.json();
        if (json.success) {
          // Deduplicate patients from appointments
          const seen = new Set<string>();
          const unique: any[] = [];
          for (const apt of json.data || []) {
            if (!seen.has(apt.user.id)) {
              seen.add(apt.user.id);
              unique.push(apt.user);
            }
          }
          setPatients(unique);
        }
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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <svg className="h-16 w-16 text-muted-foreground/30" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
        </svg>
        <h3 className="mt-4 text-lg font-semibold">No patients yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Patients who book appointments with you will appear here.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold">My Patients</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Patients you have consulted with.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {patients.map((p: any) => (
          <div
            key={p.id}
            className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {p.firstName?.[0] || "?"}
                {p.lastName?.[0] || ""}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-card-foreground">
                  {p.firstName} {p.lastName}
                </p>
                <p className="truncate text-xs text-muted-foreground">{p.email}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Profile Tab ──
function DoctorProfile() {
  const { user } = useUser();

  return (
    <div>
      <h2 className="text-2xl font-bold">Profile & Settings</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage your public doctor profile.
      </p>

      <div className="mt-8 max-w-2xl rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10 text-xl font-bold text-secondary">
            {user?.firstName?.[0] || "D"}
            {user?.lastName?.[0] || "R"}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Dr. {user?.firstName} {user?.lastName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {user?.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 border-t border-border pt-6">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Role
            </label>
            <p className="mt-1 text-sm font-medium">Doctor</p>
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

        <p className="mt-6 rounded-lg bg-muted/50 p-4 text-xs text-muted-foreground">
          To update your specialization, qualifications, or availability, please contact the platform admin.
        </p>
      </div>
    </div>
  );
}

// ── Main Page ──
export default function DoctorDashboardPage() {
  const [activeTab, setActiveTab] = useState<DoctorTab>("appointments");

  return (
    <div className="flex h-screen bg-background">
      <DoctorSidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {activeTab === "appointments" && <MyAppointments />}
        {activeTab === "patients" && <MyPatients />}
        {activeTab === "profile" && <DoctorProfile />}
      </main>
    </div>
  );
}
