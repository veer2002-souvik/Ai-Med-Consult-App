/**
 * SATTVA DENTALS — Utility Functions
 *
 * Shared utility functions used across the application.
 * Full implementation in Phase 2.
 */

import { type ClassValue, clsx } from "clsx";

/**
 * Merge class names with clsx (will add twMerge in Phase 2)
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format a problem type slug into a display name
 */
export function formatProblemName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Delay execution for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
