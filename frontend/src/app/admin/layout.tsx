/**
 * Admin Dashboard layout — strips the global Header/Footer
 * so the sidebar-based admin UI fills the full viewport.
 */
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="flex h-screen overflow-hidden bg-background">{children}</div>;
}
