import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";

import { ArabicText } from "@/components/arabic";
import { EmptyState, PageHeader, SourceLine } from "@/components/state-panels";
import { Input } from "@/components/ui/input";
import { CHAPTERS } from "@/data/chapters";
import { parseKey, TOTAL_VERSES, verseLabel } from "@/lib/plan";
import { QURAN_SOURCE } from "@/lib/sources";

export const Route = createFileRoute("/quran/")({
  validateSearch: (search): { q?: string } => {
    const raw = search["q"];
    return typeof raw === "string" && raw.trim() ? { q: raw.slice(0, 60) } : {};
  },
  head: () => ({
    meta: [
      { title: "Explore the Quran — all 114 surahs | Ayah" },
      {
        name: "description",
        content:
          "Search all 114 surahs by name, meaning or number, or jump straight to a verse such as 2:255, and open any verse for study.",
      },
      { property: "og:title", content: "Explore the Quran — all 114 surahs | Ayah" },
      {
        property: "og:description",
        content: "Find any surah or verse and open it for word-by-word study.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExplorePage,
});

const fold = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

function ExplorePage() {
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = q.trim();
  const verse = parseKey(query.replace(/\s+/g, "").replace(/[.,-]/, ":"));
  const folded = fold(query);
  const results = !query
    ? CHAPTERS
    : CHAPTERS.filter(
        (c) =>
          String(c.id) === query ||
          (folded.length > 0 && (fold(c.name).includes(folded) || fold(c.meaning).includes(folded))) ||
          c.arabic.includes(query),
      );

  return (
    <div>
      <PageHeader eyebrow="Explore Quran" title="Every surah, every verse">
        <p>
          All {CHAPTERS.length} surahs and {TOTAL_VERSES.toLocaleString("en-GB")} verses are
          available. Open any verse to study it.
        </p>
      </PageHeader>

      <div className="relative">
        <label htmlFor="surah-search" className="sr-only">
          Search surahs or go to a verse
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="surah-search"
          type="search"
          value={q}
          onChange={(event) => {
            const value = event.target.value;
            void navigate({ to: ".", search: value ? { q: value } : {}, replace: true });
          }}
          placeholder="Search by name, meaning or number — or type a verse like 2:255"
          className="h-13 bg-card pl-12 text-base"
          autoComplete="off"
        />
      </div>

      {verse ? (
        <Link
          to="/quran/$surah/$ayah"
          params={{ surah: String(verse.surah), ayah: String(verse.ayah) }}
          className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-accent px-5 py-4 font-medium text-accent-foreground"
        >
          <span>Go to verse {verseLabel(`${verse.surah}:${verse.ayah}`)}</span>
          <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
        </Link>
      ) : null}

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {query ? `${results.length} of ${CHAPTERS.length} surahs` : `${CHAPTERS.length} surahs`}
      </p>

      {results.length === 0 ? (
        <EmptyState className="mt-4" title="No surah matches that search">
          Try a different spelling, the English meaning (such as “light”), or a number from 1 to
          114.
        </EmptyState>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {results.map((chapter) => (
            <li key={chapter.id}>
              <Link
                to="/quran/$surah"
                params={{ surah: String(chapter.id) }}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border border-border bg-card px-4 py-3.5 shadow-soft transition-colors hover:border-primary/40 hover:bg-accent/40"
              >
                <span className="flex size-10 items-center justify-center rounded-full border border-gold/50 font-display text-lg font-semibold text-gold-foreground">
                  {chapter.id}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-xl font-semibold">
                    {chapter.name}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {chapter.meaning} · {chapter.verses} verses ·{" "}
                    {chapter.place === "makkah" ? "Makkah" : "Madinah"}
                  </span>
                </span>
                <ArabicText as="span" className="shrink-0 text-2xl leading-normal text-primary">
                  {chapter.arabic}
                </ArabicText>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 rounded-lg border border-border bg-secondary/50 p-5">
        <h2 className="text-2xl">Where this text comes from</h2>
        <p className="mt-2 text-muted-foreground">
          The surah list and every verse are read from {QURAN_SOURCE.name}. The app never writes
          or alters Quran text; if the source can't be reached, the verse is not shown.
        </p>
        <SourceLine className="mt-3" href={QURAN_SOURCE.url} linkLabel="Quran.com">
          {QURAN_SOURCE.name}. See <Link to="/about" className="font-medium text-primary underline underline-offset-4">Sources and method</Link>.
        </SourceLine>
      </div>
    </div>
  );
}
