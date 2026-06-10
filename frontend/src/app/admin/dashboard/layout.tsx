import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ── Protect: require auth + DOCTOR role ──
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");

  const user = await db.user.findUnique({
    where: { clerkId: clerkUserId },
  });

  if (!user || user.role !== "DOCTOR") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-background">
      {children}
    </div>
  );
}
