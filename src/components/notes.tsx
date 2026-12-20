import { Link } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import { parseKey, verseLabel } from "@/lib/plan";
import { studyActions, type Note } from "@/lib/study-store";

const NOT_SAVED = "Your browser didn't save this. Check that storage isn't blocked.";

export function NoteComposer({ verseKey }: { verseKey: string }) {
  const [text, setText] = useState("");
  const id = useId();

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        if (studyActions.addNote(verseKey, trimmed)) {
          setText("");
          toast.success("Reflection saved on this device");
        } else toast.error(NOT_SAVED);
      }}
    >
      <label htmlFor={id} className="block text-sm font-semibold">
        Your reflection on {verseLabel(verseKey)}
      </label>
      <Textarea
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={5}
        maxLength={5000}
        placeholder="What did you notice? What will you carry into today?"
        className="bg-card text-base"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Saved only in this browser, on this device.</p>
        <Button type="submit" disabled={!text.trim()}>
          Save reflection
        </Button>
      </div>
    </form>
  );
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function NoteItem({ note, showVerse = false }: { note: Note; showVerse?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.text);
  const id = useId();
  const parsed = parseKey(note.verseKey);
  const label = verseLabel(note.verseKey);

  return (
    <article className="rounded-lg border border-border bg-card p-5 shadow-soft">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          {showVerse && parsed ? (
            <Link
              to="/quran/$surah/$ayah"
              params={{ surah: String(parsed.surah), ayah: String(parsed.ayah) }}
              className="font-display text-xl font-semibold text-primary underline-offset-4 hover:underline"
            >
              {label}
            </Link>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {formatWhen(note.createdAt)}
            {note.updatedAt !== note.createdAt ? ` · edited ${formatWhen(note.updatedAt)}` : ""}
          </p>
        </div>
        {!editing ? (
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit reflection on ${label}`}
              onClick={() => {
                setDraft(note.text);
                setEditing(true);
              }}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={`Delete reflection on ${label}`}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this reflection?</AlertDialogTitle>
                  <AlertDialogDescription>
                    It is stored only on this device, so it can't be recovered afterwards.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      if (studyActions.deleteNote(note.id)) toast.success("Reflection deleted");
                      else toast.error(NOT_SAVED);
                    }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : null}
      </div>

      {editing ? (
        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = draft.trim();
            if (!trimmed) return;
            if (studyActions.updateNote(note.id, trimmed)) {
              setEditing(false);
              toast.success("Reflection updated");
            } else toast.error(NOT_SAVED);
          }}
        >
          <label htmlFor={id} className="sr-only">
            Edit reflection on {label}
          </label>
          <Textarea
            id={id}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={5}
            maxLength={5000}
            autoFocus
            className="text-base"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!draft.trim()}>
              Save changes
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-3 whitespace-pre-wrap break-words">{note.text}</p>
      )}
    </article>
  );
}
