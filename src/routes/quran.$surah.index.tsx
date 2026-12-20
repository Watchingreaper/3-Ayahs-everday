import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ArabicText } from "@/components/arabic";
import { RouteError, RouteNotFound, SourceLine } from "@/components/state-panels";
import { Button } from "@/components/ui/button";
import { getChapter } from "@/lib/plan";
import { SURAH_PAGE_SIZE, surahPageQuery } from "@/lib/quran-api";
import { QURAN_SOURCE, TRANSLATIONS } from "@/lib/sources";
import { useHydrated, useStudy } from "@/lib/study-store";

function resolve(surahParam: string, page: number) {
  const surah = /^[1-9]\d{0,2}$/.test(surahParam) ? Number(surahParam) : 0;
  const chapter = getChapter(surah);
  if (!chapter) return null;
  const totalPages = Math.ceil(chapter.verses / SURAH_PAGE_SIZE);
  return { chapter, totalPages, page: Math.min(Math.max(1, page), totalPages) };
}

export const Route = createFileRoute("/quran/$surah/")({
  validateSearch: (search): { page?: number } => {
    const raw = Number(search["page"]);
    return Number.isInteger(raw) && raw > 1 ? { page: raw } : {};
  },
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: async ({ params, deps, context }) => {
    const resolved = resolve(params.surah, deps.page);
    if (!resolved) throw notFound();
    await context.queryClient.ensureQueryData(surahPageQuery(resolved.chapter.id, resolved.page));
  },
  head: ({ params }) => {
    const chapter = getChapter(Number(params.surah));
    const title = chapter ? `Surah ${chapter.name} (${chapter.meaning}) | Ayah` : "Surah | Ayah";
    const description = chapter
      ? `Read Surah ${chapter.name}, ${chapter.verses} verses, in Arabic with a translation of the meaning, and open any verse for study.`
      : "Read a surah and open any verse for study.";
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
  component: SurahPage,
});

function SurahPage() {
  const { surah } = Route.useParams();
  const search = Route.useSearch();
  const resolved = resolve(surah, search.page ?? 1);
  // The loader has already rejected unknown surahs.
  if (!resolved) return <RouteNotFound />;
  return <SurahVerses {...resolved} />;
}

function SurahVerses({
  chapter,
  page,
  totalPages,
}: NonNullable<ReturnType<typeof resolve>>) {
  const { data } = useSuspenseQuery(surahPageQuery(chapter.id, page));
  const hydrated = useHydrated();
  const study = useStudy();
  const surah = String(chapter.id);

  return (
    <div>
      <header className="pb-8 pt-8 text-center sm:pt-12">
        <p className="text-sm">
          <Link to="/quran" className="font-medium text-primary underline underline-offset-4">
            All surahs
          </Link>
        </p>
        <p className="eyebrow mt-6">
          Surah {chapter.id} · {chapter.place === "makkah" ? "Makkah" : "Madinah"} ·{" "}
          {chapter.verses} verses
        </p>
        <ArabicText className="mt-3 text-center text-5xl leading-[1.8] text-primary">
          {chapter.arabic}
        </ArabicText>
        <h1 className="text-4xl sm:text-5xl">{chapter.name}</h1>
        <p className="mt-1 text-lg text-muted-foreground">{chapter.meaning}</p>
      </header>

      <ol className="divide-y divide-border border-y border-border">
        {data.verses.map((verse) => {
          const studied = hydrated && Boolean(study.studied[verse.key]);
          const translation = verse.translations[0];
          return (
            <li key={verse.key} className="py-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-lg font-semibold text-gold-foreground">
                  {verse.key}
                </span>
                {studied ? (
                  <span className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
                    Studied
                  </span>
                ) : null}
              </div>
              <ArabicText className="mt-3 text-[1.8rem] sm:text-[2.1rem]">{verse.arabic}</ArabicText>
              {translation ? <p className="mt-3 max-w-[65ch]">{translation.text}</p> : null}
              <Link
                to="/quran/$surah/$ayah"
                params={{ surah, ayah: String(verse.ayah) }}
                className="mt-3 inline-block font-medium text-primary underline underline-offset-4"
              >
                Study verse {verse.key}
              </Link>
            </li>
          );
        })}
      </ol>

      {totalPages > 1 ? (
        <nav aria-label="Pages of this surah" className="mt-6 flex items-center justify-between gap-3">
          {page > 1 ? (
            <Button asChild variant="outline">
              <Link to="/quran/$surah" params={{ surah }} search={page - 1 > 1 ? { page: page - 1 } : {}}>
                <ChevronLeft aria-hidden="true" />
                Earlier verses
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          {page < totalPages ? (
            <Button asChild variant="outline">
              <Link to="/quran/$surah" params={{ surah }} search={{ page: page + 1 }}>
                Later verses
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      ) : null}

      <SourceLine className="mt-8">
        Arabic text ({QURAN_SOURCE.script}) and translation of the meaning by {TRANSLATIONS[0].name},
        from {QURAN_SOURCE.name}. Translations are interpretations of meaning.
      </SourceLine>
    </div>
  );
}
