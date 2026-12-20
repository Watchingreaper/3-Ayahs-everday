import { queryOptions } from "@tanstack/react-query";

import { htmlToBlocks, stripInlineHtml, type TextBlock } from "./html-text";
import { parseKey } from "./plan";
import { ASBAB_SOURCE, QURAN_API_BASE, TRANSLATIONS } from "./sources";

/**
 * The only place the app talks to its content sources. Both sources allow
 * cross-origin reads, so the same code runs on the server and in the browser.
 */

export interface Word {
  position: number;
  arabic: string;
  transliteration: string | null;
  meaning: string | null;
}

export interface VerseTranslation {
  id: number;
  name: string;
  text: string;
}

export interface VerseSummary {
  key: string;
  surah: number;
  ayah: number;
  arabic: string;
  translations: VerseTranslation[];
}

export interface Verse extends VerseSummary {
  transliteration: string | null;
  words: Word[];
}

export interface SurahPage {
  verses: VerseSummary[];
  page: number;
  totalPages: number;
}

export interface SourcedText {
  blocks: TextBlock[];
  source: string;
}

export const SURAH_PAGE_SIZE = 20;

export class SourceError extends Error {
  constructor(message = "The Quran data source could not be reached.") {
    super(message);
    this.name = "SourceError";
  }
}

async function getJson(url: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch {
    throw new SourceError();
  }
  if (!response.ok) throw new SourceError(`The data source answered with an error (${response.status}).`);
  try {
    return await response.json();
  } catch {
    throw new SourceError("The data source sent a reply that could not be read.");
  }
}

interface ApiTranslation {
  resource_id: number;
  text: string;
}
interface ApiWord {
  position: number;
  char_type_name: string;
  text_uthmani?: string;
  text?: string;
  translation?: { text?: string | null } | null;
  transliteration?: { text?: string | null } | null;
}
interface ApiVerse {
  verse_key: string;
  text_uthmani: string;
  translations?: ApiTranslation[];
  words?: ApiWord[];
}

const translationIds = TRANSLATIONS.map((t) => t.id).join(",");

function toSummary(raw: ApiVerse, wanted: readonly { id: number; name: string }[]): VerseSummary {
  const parsed = parseKey(raw.verse_key);
  if (!parsed || !raw.text_uthmani) throw new SourceError("The data source sent an unexpected verse.");
  const translations: VerseTranslation[] = [];
  for (const source of wanted) {
    const match = raw.translations?.find((t) => t.resource_id === source.id);
    if (match?.text) translations.push({ id: source.id, name: source.name, text: stripInlineHtml(match.text) });
  }
  return { key: raw.verse_key, ...parsed, arabic: raw.text_uthmani, translations };
}

export async function fetchVerse(key: string): Promise<Verse> {
  const data = (await getJson(
    `${QURAN_API_BASE}/verses/by_key/${key}?words=true&word_fields=text_uthmani&translations=${translationIds}&fields=text_uthmani`,
  )) as { verse?: ApiVerse };
  if (!data.verse) throw new SourceError("The data source did not return this verse.");
  const words: Word[] = (data.verse.words ?? [])
    .filter((w) => w.char_type_name === "word")
    .map((w) => ({
      position: w.position,
      arabic: w.text_uthmani ?? w.text ?? "",
      transliteration: w.transliteration?.text?.trim() || null,
      meaning: w.translation?.text?.trim() || null,
    }))
    .filter((w) => w.arabic);
  const pieces = words.map((w) => w.transliteration);
  const transliteration = words.length > 0 && pieces.every(Boolean) ? pieces.join(" ") : null;
  return { ...toSummary(data.verse, TRANSLATIONS), transliteration, words };
}

export async function fetchSurahPage(surah: number, page: number): Promise<SurahPage> {
  const data = (await getJson(
    `${QURAN_API_BASE}/verses/by_chapter/${surah}?translations=${TRANSLATIONS[0].id}&fields=text_uthmani&per_page=${SURAH_PAGE_SIZE}&page=${page}`,
  )) as { verses?: ApiVerse[]; pagination?: { total_pages?: number } };
  if (!Array.isArray(data.verses)) throw new SourceError("The data source did not return this surah.");
  return {
    verses: data.verses.map((v) => toSummary(v, [TRANSLATIONS[0]])),
    page,
    totalPages: data.pagination?.total_pages ?? 1,
  };
}

/** Null when the configured source has no entry in this work for the verse. */
export async function fetchTafsir(tafsirId: number, key: string): Promise<SourcedText | null> {
  const data = (await getJson(`${QURAN_API_BASE}/tafsirs/${tafsirId}/by_ayah/${key}`)) as {
    tafsir?: { text?: string | null; resource_name?: string };
  };
  const blocks = htmlToBlocks(data.tafsir?.text ?? "");
  return blocks.length > 0 ? { blocks, source: data.tafsir?.resource_name ?? "" } : null;
}

/** General background for a surah, with the source named by the provider. */
export async function fetchSurahInfo(surah: number): Promise<SourcedText | null> {
  const data = (await getJson(`${QURAN_API_BASE}/chapters/${surah}/info?language=en`)) as {
    chapter_info?: { text?: string | null; source?: string | null };
  };
  const blocks = htmlToBlocks(data.chapter_info?.text ?? "");
  const source = data.chapter_info?.source?.trim();
  // Background with no named source is not shown.
  return blocks.length > 0 && source ? { blocks, source } : null;
}

/** Null when no occasion-of-revelation report is recorded for this verse. */
export async function fetchAsbab(key: string): Promise<TextBlock[] | null> {
  const parsed = parseKey(key);
  if (!parsed) return null;
  let response: Response;
  try {
    response = await fetch(`${ASBAB_SOURCE.base}/${parsed.surah}/${parsed.ayah}.json`);
  } catch {
    throw new SourceError("The occasions-of-revelation source could not be reached.");
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new SourceError("The occasions-of-revelation source answered with an error.");
  const data = (await response.json()) as { text?: string | null };
  const blocks = htmlToBlocks(data.text ?? "");
  return blocks.length > 0 ? blocks : null;
}

// Published text does not change, so one successful read is kept for the session.
const forever = { staleTime: Infinity, gcTime: 1000 * 60 * 60, retry: 1 } as const;

export const verseQuery = (key: string) =>
  queryOptions({ queryKey: ["verse", key], queryFn: () => fetchVerse(key), ...forever });

export const surahPageQuery = (surah: number, page: number) =>
  queryOptions({
    queryKey: ["surah", surah, page],
    queryFn: () => fetchSurahPage(surah, page),
    ...forever,
  });

export const tafsirQuery = (tafsirId: number, key: string) =>
  queryOptions({
    queryKey: ["tafsir", tafsirId, key],
    queryFn: () => fetchTafsir(tafsirId, key),
    ...forever,
  });

export const surahInfoQuery = (surah: number) =>
  queryOptions({ queryKey: ["surah-info", surah], queryFn: () => fetchSurahInfo(surah), ...forever });

export const asbabQuery = (key: string) =>
  queryOptions({ queryKey: ["asbab", key], queryFn: () => fetchAsbab(key), ...forever });
