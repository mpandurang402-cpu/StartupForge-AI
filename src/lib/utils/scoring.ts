import type { ValidationOutput } from "@/src/lib/types/workflow";
import { scorePercent, normalizeScoreForStorage } from "@/src/lib/utils/score";

/** Normalize the holistic model rating for backward-compatible 0–100 storage. */
export function normalizeOverallStartupScore(score: ValidationOutput["overallStartupScore"]): number {
  return normalizeScoreForStorage(score);
}

/** Accepts either the legacy percentage or an out-of-10 score. */
export function getScoreBand(score: number): { label: string; description: string } {
  const normalized = scorePercent(score);
  if (normalized >= 96) return { label: "Rare", description: "Nearly every major success condition is supported by strong, independent evidence." };
  if (normalized >= 86) return { label: "Exceptional", description: "Strong validation, differentiation, economics and a credible execution path." };
  if (normalized >= 71) return { label: "Strong", description: "A credible opportunity with meaningful evidence and a manageable set of gaps." };
  if (normalized >= 56) return { label: "Promising", description: "Worth testing further; material assumptions still need proof." };
  if (normalized >= 41) return { label: "Fragile", description: "There is a plausible starting point, but important risks remain unresolved." };
  if (normalized >= 21) return { label: "Weak", description: "Major commercial or execution gaps make investment premature." };
  return { label: "Not viable as described", description: "Fundamental issues currently undermine the business case." };
}
