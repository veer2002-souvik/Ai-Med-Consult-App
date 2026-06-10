/**
 * Doctor Dashboard layout — strips the global Header/Footer
 * so the sidebar-based doctor UI fills the full viewport.
 */
export default function DoctorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex h-screen overflow-hidden bg-background">{children}</div>;
}
