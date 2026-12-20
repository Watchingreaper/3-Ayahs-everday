import { CHAPTERS, type Chapter } from "@/data/chapters";

/** The daily habit: at least this many verses studied per day. */
export const VERSES_PER_DAY = 3;

export const TOTAL_VERSES = CHAPTERS.reduce((sum, c) => sum + c.verses, 0);

export function getChapter(surah: number): Chapter | undefined {
  return CHAPTERS[surah - 1];
}

/** Accepts only a canonical "surah:ayah" key that exists in the Quran. */
export function parseKey(key: string): { surah: number; ayah: number } | null {
  const match = /^([1-9]\d{0,2}):([1-9]\d{0,2})$/.exec(key);
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  const chapter = getChapter(surah);
  if (!chapter || ayah > chapter.verses) return null;
  return { surah, ayah };
}

/** Verse key for a 0-based position in the whole Quran; wraps around after the last verse. */
export function keyAt(index: number): string {
  let remaining = ((index % TOTAL_VERSES) + TOTAL_VERSES) % TOTAL_VERSES;
  for (const chapter of CHAPTERS) {
    if (remaining < chapter.verses) return `${chapter.id}:${remaining + 1}`;
    remaining -= chapter.verses;
  }
  return "1:1";
}

export function indexOfKey(key: string): number {
  const parsed = parseKey(key);
  if (!parsed) return -1;
  let index = 0;
  for (const chapter of CHAPTERS) {
    if (chapter.id === parsed.surah) return index + parsed.ayah - 1;
    index += chapter.verses;
  }
  return -1;
}

/** The verses for a plan day (day 0 is the first day): three consecutive verses, in Quran order. */
export function planForDay(dayIndex: number): string[] {
  const start = Math.max(0, dayIndex) * VERSES_PER_DAY;
  return Array.from({ length: VERSES_PER_DAY }, (_, i) => keyAt(start + i));
}

export function neighbours(key: string): { prev: string | null; next: string | null } {
  const index = indexOfKey(key);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? keyAt(index - 1) : null,
    next: index < TOTAL_VERSES - 1 ? keyAt(index + 1) : null,
  };
}

export function verseLabel(key: string): string {
  const parsed = parseKey(key);
  const chapter = parsed ? getChapter(parsed.surah) : undefined;
  return chapter ? `${chapter.name} ${key}` : key;
}
