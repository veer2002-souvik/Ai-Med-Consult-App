/**
 * Assessment Problem Page — Scaffold
 *
 * Dynamic route: /assessment/[problem]
 * Handles image upload and camera capture for the selected problem.
 * Full implementation in Phase 5.
 */

interface AssessmentPageProps {
  params: Promise<{ problem: string }>;
}

export default async function AssessmentPage({ params }: AssessmentPageProps) {
  const { problem } = await params;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <h1 className="text-3xl font-bold capitalize">
        {problem.replace("-", " ")} Assessment
      </h1>
      <p className="mt-4 text-muted-foreground">
        Upload a photo to begin your {problem.replace("-", " ")} analysis.
      </p>
      <div className="mt-8 rounded-2xl border-2 border-dashed border-border p-16 text-center">
        <p className="text-muted-foreground">
          📷 Image upload component will be implemented in Phase 5
        </p>
      </div>
    </div>
  );
}
