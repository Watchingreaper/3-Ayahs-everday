import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ArabicText } from "@/components/arabic";
import { RouteError, RouteNotFound, SourceLine } from "@/components/state-panels";
import { StudiedToggle } from "@/components/studied-toggle";
import { StudySections } from "@/components/study-sections";
import { Button } from "@/components/ui/button";
import { getChapter, neighbours, parseKey } from "@/lib/plan";
import { verseQuery } from "@/lib/quran-api";
import { QURAN_SOURCE, quranComVerseUrl } from "@/lib/sources";

export const Route = createFileRoute("/quran/$surah/$ayah")({
  loader: async ({ params, context }) => {
    const key = `${params.surah}:${params.ayah}`;
    if (!parseKey(key)) throw notFound();
    await context.queryClient.ensureQueryData(verseQuery(key));
  },
  head: ({ params }) => {
    const chapter = getChapter(Number(params.surah));
    const ref = `${params.surah}:${params.ayah}`;
    const title = chapter
      ? `${chapter.name} ${ref} — study this verse | Ayah`
      : "Verse study | Ayah";
    const description = chapter
      ? `Study Surah ${chapter.name}, verse ${params.ayah}: Arabic, transliteration, translation, word by word, sourced tafsir and your own reflection.`
      : "Study a Quran verse with word-by-word meaning and sourced tafsir.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: VersePage,
});

function VerseLink({ verseKey, direction }: { verseKey: string | null; direction: "prev" | "next" }) {
  const parsed = verseKey ? parseKey(verseKey) : null;
  const label = direction === "prev" ? "Previous verse" : "Next verse";
  const content =
    direction === "prev" ? (
      <>
        <ChevronLeft aria-hidden="true" />
        Previous
      </>
    ) : (
      <>
        Next
        <ChevronRight aria-hidden="true" />
      </>
    );
  if (!parsed) {
    return (
      <Button variant="ghost" size="sm" disabled aria-label={label}>
        {content}
      </Button>
    );
  }
  return (
    <Button asChild variant="ghost" size="sm">
      <Link
        to="/quran/$surah/$ayah"
        params={{ surah: String(parsed.surah), ayah: String(parsed.ayah) }}
        aria-label={`${label}, ${verseKey}`}
      >
        {content}
      </Link>
    </Button>
  );
}

function VersePage() {
  const { surah, ayah } = Route.useParams();
  const key = `${surah}:${ayah}`;
  const { data: verse } = useSuspenseQuery(verseQuery(key));
  const chapter = getChapter(verse.surah);
  const { prev, next } = neighbours(key);

  return (
    <article className="pt-6 sm:pt-8">
      <nav aria-label="Verse navigation" className="flex items-center justify-between gap-3">
        <VerseLink verseKey={prev} direction="prev" />
        <Link
          to="/quran/$surah"
          params={{ surah }}
          className="truncate text-sm font-medium text-primary underline underline-offset-4"
        >
          Surah {chapter?.name}
        </Link>
        <VerseLink verseKey={next} direction="next" />
      </nav>

      <header className="mt-6 rounded-lg border border-border bg-card p-6 shadow-soft sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">
              Surah {verse.surah} · Ayah {verse.ayah}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">
              {chapter?.name} {verse.key}
            </h1>
            {chapter ? <p className="text-muted-foreground">{chapter.meaning}</p> : null}
          </div>
          {chapter ? (
            <ArabicText as="span" className="text-3xl text-primary">
              {chapter.arabic}
            </ArabicText>
          ) : null}
        </div>

        <ArabicText className="mt-8 text-[2.1rem] sm:text-[2.75rem]">{verse.arabic}</ArabicText>

        {verse.transliteration ? (
          <div className="mt-6">
            <h2 className="eyebrow">Transliteration</h2>
            <p className="mt-1 text-lg italic text-muted-foreground">{verse.transliteration}</p>
          </div>
        ) : null}

        <div className="mt-6 border-t border-border pt-6">
          <h2 className="eyebrow">Translation of the meaning</h2>
          <div className="mt-3 space-y-5">
            {verse.translations.length > 0 ? (
              verse.translations.map((t) => (
                <div key={t.id}>
                  <p className="max-w-[65ch] text-lg">{t.text}</p>
                  <p className="mt-1 text-sm text-muted-foreground">— {t.name}</p>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">
                No translation is available from the configured source.
              </p>
            )}
          </div>
          <p className="mt-5 rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">
            Translations are interpretations of the meaning in another language. They are not the
            Quran itself, and translators differ.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <StudiedToggle verseKey={verse.key} />
          <SourceLine href={quranComVerseUrl(verse.surah, verse.ayah)} linkLabel="Verify on Quran.com">
            Arabic text ({QURAN_SOURCE.script}), transliteration and translations from{" "}
            {QURAN_SOURCE.name}.
          </SourceLine>
        </div>
      </header>

      <section aria-label="Study this verse" className="mt-8">
        <StudySections key={verse.key} verse={verse} />
      </section>
    </article>
  );
}
