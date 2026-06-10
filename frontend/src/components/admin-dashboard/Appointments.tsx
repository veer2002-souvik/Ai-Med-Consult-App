"use client";

import { useEffect, useState } from "react";

interface AppointmentItem {
  id: string;
  scheduledAt: string;
  status: string;
  notes: string | null;
  user: { firstName: string | null; lastName: string | null };
}

export function Appointments() {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const res = await fetch("/api/admin/appointments");
        const json = await res.json();
        if (json.success) setAppointments(json.data || []);
      } catch {
        // Silent fail
      } finally {
        setLoading(false);
      }
    }
    fetchAppointments();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Appointments</h2>
        {[1, 2].map((i) => (
          <div key={i} className="animate-pulse rounded-xl border border-border p-5">
            <div className="h-4 w-1/3 rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-foreground mb-6">Upcoming Appointments</h2>

      {appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
          <svg className="h-12 w-12 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
          </svg>
          <p className="mt-3 text-muted-foreground">No upcoming appointments.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <div key={apt.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-5 shadow-sm">
              <div>
                <p className="text-sm font-semibold text-card-foreground">
                  {apt.user.firstName || "Patient"} {apt.user.lastName || ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(apt.scheduledAt).toLocaleString("en-IN")}
                </p>
                {apt.notes && <p className="mt-1 text-xs text-muted-foreground italic">{apt.notes}</p>}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                apt.status === "CONFIRMED" ? "bg-success/15 text-success" :
                apt.status === "COMPLETED" ? "bg-primary/15 text-primary" :
                "bg-muted text-muted-foreground"
              }`}>
                {apt.status.toLowerCase()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
