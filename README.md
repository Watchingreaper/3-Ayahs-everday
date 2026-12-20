# Ayah — Beyond the Words

A personal daily Quran study companion for beginners. The habit: study at least three verses a day, not merely read them.

## Features
- **Today**: three verses per day in Quran order, 0/3–3/3 progress, mark studied, previous/next day, completion state.
- **Verse study**: Arabic (RTL), transliteration, two translations, and tabs for Word by Word, Historical Context, Tafsir, Deeper Meaning and Practical Reflection.
- **Explore Quran**: search all 114 surahs, jump to a verse (`2:255`), read a surah, open any verse.
- **Reflection Journal**: write, edit, delete and revisit notes per verse.
- **Progress**: verses studied, days completed, current and longest streak.
- **About**: sources, method and disclaimer.

Progress and notes are stored in the browser's `localStorage` (`ayah.study.v1`). No accounts, no backend.

## Local setup
```
bun install
bun run dev      # http://localhost:8080
bunx vitest run  # rule tests
```

## Content safety approach
- The app writes no Quran text, translation, tafsir, hadith or citation. Everything is fetched from the configured sources and shown as received, with the source beside it.
- Remote HTML is converted to plain text (`src/lib/html-text.ts`); it is never rendered as markup.
- When a source fails or has nothing for a verse, the UI says so and shows nothing instead.
- Asbab al-Nuzul is shown only when the configured work has an entry, and is labelled "reported, not graded".
- Reflection prompts and user notes are labelled as personal, separate from tafsir.
- Per-word grammar is not shown (no configured source provides it); the app links to the Quranic Arabic Corpus.

## Configuring trusted data sources
All sources are declared in `src/lib/sources.ts`; all fetching is in `src/lib/quran-api.ts`.
- **Quran text, words, translations, tafsir, surah info**: Quran.com API v4 (`QURAN_API_BASE`). Change `TRANSLATIONS` / `TAFSIRS` ids using `/resources/translations` and `/resources/tafsirs`.
- **Asbab al-Nuzul**: al-Wahidi (trans. Mokrane Guezzou) via the `spa5k/tafsir_api` open dataset (`ASBAB_SOURCE`). This is a community mirror; replace it with a publisher-verified dataset when one is available.
- **Surah list**: `src/data/chapters.ts`, generated from `/chapters`. Re-fetch rather than edit.
- To use another provider, keep the return types in `quran-api.ts` and replace the fetch functions.
