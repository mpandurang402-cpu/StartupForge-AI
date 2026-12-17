/**
 * Startup ratings have appeared in three representations across app releases:
 * - 0..100: canonical Firestore percentage (70 means 7/10)
 * - 0..10: model / legacy rating (7 means 7/10)
 * - 0..1: fractional rating (0.7 means 7/10)
 *
 * The UI always works from a normalized 0..100 percentage so the numeric
 * label and progress bar cannot disagree.
 */
export function scorePercent(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;

  let percent: number;
  if (numeric > 0 && numeric < 1) {
    // Some model responses express a rating as a fraction (e.g. 0.7 = 70%).
    percent = numeric * 100;
  } else if (numeric >= 0 && numeric <= 10) {
    // 0..10 legacy/model score (e.g. 7 = 70%).
    percent = numeric * 10;
  } else {
    // Canonical percentage score.
    percent = numeric;
  }

  return Math.min(100, Math.max(0, percent));
}

/** Numeric rating on a 0..10 scale. */
export function scoreRating(value: unknown): number {
  return scorePercent(value) / 10;
}

/** Display score without unnecessary trailing zeroes. */
export function scoreOutOfTen(value: unknown): string {
  return Number(scoreRating(value).toFixed(1)).toString();
}

/** Normalize incoming scores into canonical 0..100 Firestore storage. */
export function normalizeScoreForStorage(value: unknown): number {
  return Math.round(scorePercent(value) * 10) / 10;
}
