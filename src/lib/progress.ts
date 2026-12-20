import { VERSES_PER_DAY } from "./plan";

/** Local calendar date as YYYY-MM-DD. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toUtcDay(dateKey: string): number {
  const [y = 1970, m = 1, d = 1] = dateKey.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function diffDays(from: string, to: string): number {
  return toUtcDay(to) - toUtcDay(from);
}

export function addDays(dateKey: string, days: number): string {
  const date = new Date((toUtcDay(dateKey) + days) * 86_400_000);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateKey(dateKey: string, options?: Intl.DateTimeFormatOptions): string {
  const [y = 1970, m = 1, d = 1] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(
    "en-GB",
    options ?? { weekday: "long", day: "numeric", month: "long" },
  );
}

/** How many verses were marked studied on each date. `studied` maps verse key -> date key. */
export function versesPerDate(studied: Record<string, string>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const date of Object.values(studied)) counts.set(date, (counts.get(date) ?? 0) + 1);
  return counts;
}

/** A day is complete when at least three verses were studied on it. */
export function completedDates(studied: Record<string, string>): Set<string> {
  const done = new Set<string>();
  for (const [date, count] of versesPerDate(studied)) if (count >= VERSES_PER_DAY) done.add(date);
  return done;
}

/** Consecutive completed days ending today, or ending yesterday while today is still open. */
export function currentStreak(done: Set<string>, today: string): number {
  let cursor = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(done: Set<string>): number {
  let best = 0;
  for (const date of done) {
    if (done.has(addDays(date, -1))) continue;
    let length = 1;
    while (done.has(addDays(date, length))) length += 1;
    best = Math.max(best, length);
  }
  return best;
}
