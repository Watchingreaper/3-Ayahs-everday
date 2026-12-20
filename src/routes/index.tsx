import { useQueries } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";

import { ArabicText } from "@/components/arabic";
import { Divider, StarMark } from "@/components/ornaments";
import { ErrorPanel } from "@/components/state-panels";
import { StudiedToggle } from "@/components/studied-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { parseKey, planForDay, verseLabel, VERSES_PER_DAY } from "@/lib/plan";
import { addDays, diffDays, formatDateKey, toDateKey } from "@/lib/progress";
import { verseQuery, type Verse } from "@/lib/quran-api";
import { TRANSLATIONS } from "@/lib/sources";
import { studyActions, useHydrated, useStudy } from "@/lib/study-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  // `d` is the day shown, counted from today: -1 is yesterday, 1 is tomorrow.
  validateSearch: (search): { d?: number } => {
    const raw = Number(search["d"]);
    return Number.isInteger(raw) && raw !== 0 ? { d: raw } : {};
  },
  head: () => ({
    meta: [
      { title: "Today's study — Ayah, Beyond the Words" },
      {
        name: "description",
        content:
          "Your daily Quran study plan: three verses to study, not just read, with word-by-word meaning, sourced tafsir and space to reflect.",
      },
      { property: "og:title", content: "Today's study — Ayah, Beyond the Words" },
      {
        property: "og:description",
        content: "Three Quran verses a day, studied with sourced explanation and your own reflection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TodayPage,
});

function TodayPage() {
  const hydrated = useHydrated();
  return (
    <div>
      <div className="geo-pattern -mx-5 border-b border-border px-5 sm:-mx-8 sm:px-8">
        <header className="pb-8 pt-10 sm:pt-14">
          <p className="eyebrow">Daily study</p>
          <h1 className="mt-3 text-4xl text-balance sm:text-5xl">Three verses, studied well.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Read each verse slowly, look at its words, see what the scholars explain, then write
            what you take from it.
          </p>
        </header>
      </div>
      {hydrated ? <DayPlan /> : <PlanSkeleton />}
    </div>
  );
}

function PlanSkeleton() {
  return (
    <div className="space-y-5 pt-8" role="status" aria-label="Loading today's verses">
      <Skeleton className="h-16 w-full" />
      {Array.from({ length: VERSES_PER_DAY }, (_, i) => (
        <Skeleton key={i} className="h-56 w-full" />
      ))}
    </div>
  );
}

function DayPlan() {
  const { d = 0 } = Route.useSearch();
  const study = useStudy();
  const today = toDateKey(new Date());

  useEffect(() => {
    studyActions.ensureStartDate(today);
  }, [today]);

  const startDate = study.startDate ?? today;
  const todayIndex = Math.max(0, diffDays(startDate, today));
  const dayIndex = Math.max(0, todayIndex + d);
  const offset = dayIndex - todayIndex;
  const date = addDays(today, offset);
  const keys = planForDay(dayIndex);
  const results = useQueries({ queries: keys.map((key) => verseQuery(key)) });

  const done = keys.filter((key) => study.studied[key]).length;
  const complete = done === keys.length;
  const dayName = offset === 0 ? "Today" : offset === -1 ? "Yesterday" : offset === 1 ? "Tomorrow" : null;

  return (
    <div className="pt-8">
      <section aria-label="Study day" className="rounded-lg border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          {dayIndex > 0 ? (
            <Button asChild variant="outline" size="icon" aria-label="Previous day">
              <Link to="/" search={offset - 1 === 0 ? {} : { d: offset - 1 }}>
                <ChevronLeft aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="icon" aria-label="Previous day" disabled>
              <ChevronLeft aria-hidden="true" />
            </Button>
          )}
          <div className="min-w-0 text-center">
            <p className="eyebrow">Day {dayIndex + 1} of your plan</p>
            <h2 className="mt-1 truncate text-2xl sm:text-3xl">
              {dayName ? `${dayName} · ` : ""}
              {formatDateKey(date)}
            </h2>
          </div>
          <Button asChild variant="outline" size="icon" aria-label="Next day">
            <Link to="/" search={offset + 1 === 0 ? {} : { d: offset + 1 }}>
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold">Verses studied</p>
            <p className="font-display text-2xl font-semibold text-primary" aria-live="polite">
              {done} / {keys.length}
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Verses studied this day"
            aria-valuemin={0}
            aria-valuemax={keys.length}
            aria-valuenow={done}
            className="mt-2 grid grid-cols-3 gap-2"
          >
            {keys.map((key, i) => (
              <span
                key={key}
                className={cn(
                  "h-2 rounded-full transition-colors",
                  i < done ? "bg-primary" : "bg-secondary",
                )}
              />
            ))}
          </div>
        </div>

        {offset !== 0 ? (
          <p className="mt-5 text-center text-sm">
            <Link to="/" className="font-medium text-primary underline underline-offset-4">
              Back to today
            </Link>
          </p>
        ) : null}
      </section>

      {complete ? (
        <section
          aria-live="polite"
          className="mt-6 rounded-lg border border-gold/40 bg-gold-soft/50 px-6 py-8 text-center"
        >
          <StarMark className="mx-auto size-8 text-gold" />
          <h2 className="mt-3 text-3xl">This day's study is complete</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Three verses, studied with care. Let one of them stay with you through the day.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline">
              <Link to="/journal">Open your journal</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/progress">See your progress</Link>
            </Button>
          </div>
        </section>
      ) : null}

      <ol className="mt-6 space-y-5">
        {keys.map((key, i) => {
          const result = results[i];
          return (
            <li key={key}>
              {result?.data ? (
                <VerseCard verse={result.data} index={i} studied={Boolean(study.studied[key])} />
              ) : result?.isError ? (
                <ErrorPanel
                  title={`${verseLabel(key)} couldn't be loaded`}
                  onRetry={() => void result.refetch()}
                />
              ) : (
                <Skeleton className="h-56 w-full" role="status" aria-label={`Loading ${verseLabel(key)}`} />
              )}
            </li>
          );
        })}
      </ol>

      <Divider className="mt-10" />
      <p className="mx-auto mt-6 max-w-xl text-center text-sm text-muted-foreground">
        Missed a day? Use the arrows to go back and catch up. Your progress and notes are stored
        only in this browser, on this device.
      </p>
    </div>
  );
}

function VerseCard({ verse, index, studied }: { verse: Verse; index: number; studied: boolean }) {
  const primary = verse.translations.find((t) => t.id === TRANSLATIONS[0].id) ?? verse.translations[0];
  const parsed = parseKey(verse.key);

  return (
    <article
      aria-label={verseLabel(verse.key)}
      className={cn(
        "rounded-lg border bg-card p-5 shadow-soft transition-colors sm:p-7",
        studied ? "border-primary/40" : "border-border",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Verse {index + 1} of 3</p>
        <p className="font-display text-xl font-semibold text-primary">{verseLabel(verse.key)}</p>
      </div>
      <ArabicText className="mt-5 text-[1.9rem] sm:text-4xl">{verse.arabic}</ArabicText>
      {primary ? (
        <div className="mt-5 border-t border-border pt-4">
          <p className="max-w-[65ch]">{primary.text}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {primary.name} · a translation of the meaning
          </p>
        </div>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {parsed ? (
          <Button asChild variant="outline">
            <Link
              to="/quran/$surah/$ayah"
              params={{ surah: String(parsed.surah), ayah: String(parsed.ayah) }}
            >
              Study this verse
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        ) : null}
        <StudiedToggle verseKey={verse.key} />
      </div>
    </article>
  );
}
