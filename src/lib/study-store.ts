import { useSyncExternalStore } from "react";

/** Progress and notes live only in this browser's localStorage. */
const STORAGE_KEY = "ayah.study.v1";

export interface Note {
  id: string;
  verseKey: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyState {
  /** Date key of the first day of the study plan. */
  startDate: string | null;
  /** Verse key -> date key of the day it was marked studied. */
  studied: Record<string, string>;
  notes: Note[];
}

const EMPTY: StudyState = { startDate: null, studied: {}, notes: [] };

let cache: StudyState | null = null;
const listeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalise(raw: unknown): StudyState {
  if (!isRecord(raw)) return EMPTY;
  const studied: Record<string, string> = {};
  if (isRecord(raw["studied"])) {
    for (const [key, value] of Object.entries(raw["studied"])) {
      if (typeof value === "string") studied[key] = value;
    }
  }
  const notes: Note[] = [];
  if (Array.isArray(raw["notes"])) {
    for (const n of raw["notes"] as unknown[]) {
      if (
        isRecord(n) &&
        typeof n["id"] === "string" &&
        typeof n["verseKey"] === "string" &&
        typeof n["text"] === "string" &&
        typeof n["createdAt"] === "string" &&
        typeof n["updatedAt"] === "string"
      ) {
        notes.push({
          id: n["id"],
          verseKey: n["verseKey"],
          text: n["text"],
          createdAt: n["createdAt"],
          updatedAt: n["updatedAt"],
        });
      }
    }
  }
  return {
    startDate: typeof raw["startDate"] === "string" ? raw["startDate"] : null,
    studied,
    notes,
  };
}

function read(): StudyState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? normalise(JSON.parse(raw)) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

/** Returns false when the browser refused to save (private mode, storage full). */
function write(next: StudyState): boolean {
  cache = next;
  let saved = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    saved = false;
  }
  listeners.forEach((listener) => listener());
  return saved;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStudy(): StudyState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const noopSubscribe = () => () => {};
/** False on the server and during hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export const studyActions = {
  ensureStartDate(today: string): void {
    const state = read();
    if (!state.startDate) write({ ...state, startDate: today });
  },
  setStudied(verseKey: string, studied: boolean, today: string): boolean {
    const state = read();
    const next = { ...state.studied };
    if (studied) next[verseKey] = today;
    else delete next[verseKey];
    return write({ ...state, studied: next });
  },
  addNote(verseKey: string, text: string): boolean {
    const state = read();
    const now = new Date().toISOString();
    const note: Note = { id: crypto.randomUUID(), verseKey, text, createdAt: now, updatedAt: now };
    return write({ ...state, notes: [note, ...state.notes] });
  },
  updateNote(id: string, text: string): boolean {
    const state = read();
    const now = new Date().toISOString();
    return write({
      ...state,
      notes: state.notes.map((n) => (n.id === id ? { ...n, text, updatedAt: now } : n)),
    });
  },
  deleteNote(id: string): boolean {
    const state = read();
    return write({ ...state, notes: state.notes.filter((n) => n.id !== id) });
  },
  reset(): boolean {
    return write(EMPTY);
  },
};
