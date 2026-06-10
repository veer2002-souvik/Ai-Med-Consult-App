"use client";

import { useState } from "react";
import { Sidebar } from "@/components/admin-dashboard/Sidebar";
import { ReviewQueue } from "@/components/admin-dashboard/ReviewQueue";
import { ApprovedCases } from "@/components/admin-dashboard/ApprovedCases";
import { Appointments } from "@/components/admin-dashboard/Appointments";
import { Settings } from "@/components/admin-dashboard/Settings";

export type DashboardTab = "queue" | "approved" | "appointments" | "settings";

export default function DoctorDashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("queue");

  return (
    <>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {activeTab === "queue" && <ReviewQueue />}
        {activeTab === "approved" && <ApprovedCases />}
        {activeTab === "appointments" && <Appointments />}
        {activeTab === "settings" && <Settings />}
      </main>
    </>
  );
}
