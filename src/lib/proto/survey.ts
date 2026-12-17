
/**
 * The talk's closing satisfaction survey: five levels, one tap per phone.
 * Votes are counters in a Redis hash per session (`gif` live, `ensayo`
 * rehearsal), next to the prototype's event counters.
 *
 * Its storage keys live in `session.ts` with the other per-session keys.
 *
 * No imports on purpose, so the Node test runner can load it directly.
 */
export type SurveyLevel = 1 | 2 | 3 | 4 | 5;

export const SURVEY_LEVELS: ReadonlyArray<{ level: SurveyLevel; emoji: string; label: string }> = [
  { level: 1, emoji: "😞", label: "Nada" },
  { level: 2, emoji: "🙁", label: "Poco" },
  { level: 3, emoji: "😐", label: "Normal" },
  { level: 4, emoji: "🙂", label: "Bastante" },
  { level: 5, emoji: "😍", label: "Mucho" },
];

export type SurveyCounts = {
  /** Votes per level, index 0 is level 1. */
  counts: [number, number, number, number, number];
  total: number;
};

/** An integer from 1 to 5, or null for anything else. */
export function parseLevel(value: unknown): SurveyLevel | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5
    ? (value as SurveyLevel)
    : null;
}

/** The raw hash as five counts and their total. Unknown fields and bad values count as nothing. */
export function surveyCounts(raw: Record<string, string>): SurveyCounts {
  const counts = [1, 2, 3, 4, 5].map((level) => {
    const n = Number.parseInt(raw[String(level)] ?? "0", 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }) as SurveyCounts["counts"];
  return { counts, total: counts.reduce((a, b) => a + b, 0) };
}
