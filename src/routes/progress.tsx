import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { EmptyState, PageHeader } from "@/components/state-panels";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { parseKey, TOTAL_VERSES, verseLabel, VERSES_PER_DAY } from "@/lib/plan";
import {
  addDays,
  completedDates,
  currentStreak,
  formatDateKey,
  longestStreak,
  toDateKey,
  versesPerDate,
} from "@/lib/progress";
import { studyActions, useHydrated, useStudy } from "@/lib/study-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — verses studied and your streak | Ayah" },
      {
        name: "description",
        content: "See how many verses you have studied, which days you completed, and your current streak. Stored only on this device.",
      },
      { property: "og:title", content: "Progress | Ayah" },
      { property: "og:description", content: "Verses studied, days completed and your study streak." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-display text-5xl font-semibold text-primary">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

function ProgressPage() {
  const hydrated = useHydrated();
  return (
    <div>
      <PageHeader eyebrow="Progress" title="A steady habit, one day at a time">
        <p>A day counts as complete when you study at least {VERSES_PER_DAY} verses on it.</p>
      </PageHeader>
      {hydrated ? <ProgressBody /> : <Skeleton className="h-64 w-full" role="status" aria-label="Loading your progress" />}
    </div>
  );
}

function ProgressBody() {
  const study = useStudy();
  const today = toDateKey(new Date());
  const counts = versesPerDate(study.studied);
  const done = completedDates(study.studied);
  const total = Object.keys(study.studied).length;
  const streak = currentStreak(done, today);
  const days = Array.from({ length: 35 }, (_, i) => addDays(today, i - 34));
  const recent = Object.entries(study.studied)
    .sort((a, b) => b[1].localeCompare(a[1]))
    .slice(0, 9);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Verses studied" value={String(total)} hint={`of ${TOTAL_VERSES.toLocaleString("en-GB")} in the Quran`} />
        <Stat label="Days completed" value={String(done.size)} hint={`${VERSES_PER_DAY} or more verses in a day`} />
        <Stat label="Current streak" value={String(streak)} hint={streak === 1 ? "day in a row" : "days in a row"} />
        <Stat label="Longest streak" value={String(longestStreak(done))} hint="your best run so far" />
      </div>

      <section aria-label="Last five weeks" className="rounded-lg border border-border bg-card p-5 shadow-soft sm:p-6">
        <h2 className="text-2xl">The last five weeks</h2>
        <ul className="mt-4 grid grid-cols-7 gap-2">
          {days.map((date) => {
            const count = counts.get(date) ?? 0;
            const complete = count >= VERSES_PER_DAY;
            return (
              <li
                key={date}
                aria-label={`${formatDateKey(date)}: ${count} ${count === 1 ? "verse" : "verses"} studied`}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-md border text-sm font-medium",
                  complete && "border-primary bg-primary text-primary-foreground",
                  !complete && count > 0 && "border-gold bg-gold-soft text-gold-foreground",
                  count === 0 && "border-border text-muted-foreground",
                  date === today && "ring-2 ring-ring ring-offset-2 ring-offset-card",
                )}
              >
                <span aria-hidden="true">{Number(date.slice(8))}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
          Green: day complete. Gold: started, fewer than {VERSES_PER_DAY} verses. Today is outlined.
        </p>
      </section>

      <section aria-label="Recently studied">
        <h2 className="text-2xl">Recently studied</h2>
        {recent.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No verses studied yet"
            action={
              <Button asChild>
                <Link to="/">Start today's study</Link>
              </Button>
            }
          >
            Mark a verse as studied and it will appear here.
          </EmptyState>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map(([key, date]) => {
              const parsed = parseKey(key);
              if (!parsed) return null;
              return (
                <li key={key}>
                  <Link
                    to="/quran/$surah/$ayah"
                    params={{ surah: String(parsed.surah), ayah: String(parsed.ayah) }}
                    className="block rounded-lg border border-border bg-card px-4 py-3 shadow-soft hover:border-primary/40"
                  >
                    <span className="block font-display text-xl font-semibold text-primary">{verseLabel(key)}</span>
                    <span className="text-sm text-muted-foreground">{formatDateKey(date)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-border bg-secondary/50 p-5">
        <h2 className="text-2xl">Stored on this device</h2>
        <p className="mt-2 text-muted-foreground">
          Your progress and reflections are kept only in this browser. They are not sent anywhere,
          do not appear on other devices, and are lost if you clear this browser's site data.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="mt-4">
              Erase my progress and notes
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Erase everything on this device?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes your studied verses, streak and every reflection. It can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my data</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  studyActions.reset();
                  toast.success("Progress and notes erased");
                }}
              >
                Erase
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}
