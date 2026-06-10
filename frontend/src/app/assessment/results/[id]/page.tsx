/**
 * Assessment Results Page — Scaffold
 *
 * Dynamic route: /assessment/results/[id]
 * Displays assessment results.
 * Results are BLURRED if user is not authenticated.
 * Full implementation in Phase 5.
 */

interface ResultsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ResultsPage({ params }: ResultsPageProps) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <h1 className="text-3xl font-bold">Assessment Results</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Assessment ID: {id}
      </p>
      <div className="mt-8 w-full max-w-2xl rounded-2xl border border-border p-8">
        <div className="space-y-4 blur-md select-none">
          <div className="h-6 w-3/4 rounded bg-muted animate-pulse" />
          <div className="h-6 w-1/2 rounded bg-muted animate-pulse" />
          <div className="h-32 w-full rounded bg-muted animate-pulse" />
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          🔒 Sign in to view your full results
        </p>
      </div>
    </div>
  );
}
