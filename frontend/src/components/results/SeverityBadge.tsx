interface SeverityBadgeProps {
  severity: string;
  size?: "sm" | "md" | "lg";
}

const SEVERITY_STYLES: Record<string, string> = {
  low: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  none: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  moderate: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  high: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  severe: "bg-red-600/20 text-red-800 dark:text-red-300 border-red-600/30",
};

const SIZE_STYLES: Record<string, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-1.5 text-base",
};

export function SeverityBadge({ severity, size = "md" }: SeverityBadgeProps) {
  const key = severity?.toLowerCase() || "none";
  const colorClass = SEVERITY_STYLES[key] || SEVERITY_STYLES.none;
  const sizeClass = SIZE_STYLES[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold capitalize ${colorClass} ${sizeClass}`}
    >
      {severity || "None"}
    </span>
  );
}
