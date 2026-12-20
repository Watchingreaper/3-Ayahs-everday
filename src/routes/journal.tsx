import { createFileRoute, Link } from "@tanstack/react-router";

import { NoteItem } from "@/components/notes";
import { EmptyState, PageHeader } from "@/components/state-panels";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated, useStudy } from "@/lib/study-store";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Reflection Journal — your notes on each verse | Ayah" },
      {
        name: "description",
        content: "Revisit, edit and delete the personal reflections you wrote while studying each verse. Stored only on this device.",
      },
      { property: "og:title", content: "Reflection Journal | Ayah" },
      { property: "og:description", content: "Your private reflections on the verses you have studied." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: JournalPage,
});

function JournalPage() {
  const hydrated = useHydrated();
  const { notes } = useStudy();

  return (
    <div>
      <PageHeader eyebrow="Reflection Journal" title="What you have taken from the verses">
        <p>
          Your own notes, newest first. They are personal reflections, not tafsir, and they are
          stored only in this browser on this device.
        </p>
      </PageHeader>
      {!hydrated ? (
        <Skeleton className="h-40 w-full" role="status" aria-label="Loading your journal" />
      ) : notes.length === 0 ? (
        <EmptyState
          title="Your journal is empty"
          action={
            <Button asChild>
              <Link to="/">Go to today's verses</Link>
            </Button>
          }
        >
          Open a verse, choose Practical Reflection, and write what you noticed. It will be kept
          here.
        </EmptyState>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {notes.length} {notes.length === 1 ? "reflection" : "reflections"}
          </p>
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} showVerse />
          ))}
        </div>
      )}
    </div>
  );
}
