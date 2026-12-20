import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getChapter, verseLabel } from "@/lib/plan";
import { asbabQuery, surahInfoQuery, tafsirQuery, type Verse } from "@/lib/quran-api";
import {
  ASBAB_SOURCE,
  corpusVerseUrl,
  QURAN_SOURCE,
  quranComTafsirUrl,
  quranComVerseUrl,
  TAFSIRS,
} from "@/lib/sources";
import { useHydrated, useStudy } from "@/lib/study-store";
import { cn } from "@/lib/utils";

import { ArabicText } from "./arabic";
import { NoteComposer, NoteItem } from "./notes";
import { ProseBlocks } from "./prose-blocks";
import { EmptyState, ErrorPanel, SourceLine } from "./state-panels";

const TABS = [
  { value: "words", label: "Word by Word" },
  { value: "context", label: "Historical Context" },
  { value: "tafsir", label: "Tafsir" },
  { value: "meaning", label: "Deeper Meaning" },
  { value: "reflection", label: "Practical Reflection" },
] as const;

function LoadingLines() {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      <Skeleton className="h-5 w-11/12" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-4/5" />
    </div>
  );
}

function Panel({
  label,
  tone = "plain",
  title,
  children,
}: {
  label: string;
  tone?: "plain" | "sourced" | "personal";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border p-5 sm:p-6",
        tone === "sourced" && "border-border bg-card shadow-soft",
        tone === "plain" && "border-border bg-secondary/50",
        tone === "personal" && "border-gold/40 bg-gold-soft/40",
      )}
    >
      <p className="eyebrow">{label}</p>
      <h3 className="mt-2 text-2xl">{title}</h3>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function WordByWord({ verse }: { verse: Verse }) {
  if (verse.words.length === 0) {
    return (
      <EmptyState title="No word-by-word data">
        The configured source has no word breakdown for this verse.
      </EmptyState>
    );
  }
  return (
    <div className="space-y-5">
      <ol dir="rtl" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {verse.words.map((word) => (
          <li
            key={word.position}
            className="flex flex-col items-center rounded-lg border border-border bg-card px-3 py-4 text-center shadow-soft"
          >
            <ArabicText as="span" className="text-center text-3xl leading-[1.9]">
              {word.arabic}
            </ArabicText>
            <span dir="ltr" className="mt-1 text-sm italic text-muted-foreground">
              {word.transliteration ?? "—"}
            </span>
            <span dir="ltr" className="mt-1 font-medium">
              {word.meaning ?? "No meaning in source"}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">
        Words run right to left, in the order they are recited. Each gloss is a brief word-level
        meaning; a single Arabic word often carries more than one English word can.
      </p>
      <SourceLine href={quranComVerseUrl(verse.surah, verse.ayah)} linkLabel="View on Quran.com">
        Word text, transliteration and word meanings from {QURAN_SOURCE.name}.
      </SourceLine>
      <div className="rounded-lg border border-border bg-secondary/50 p-5">
        <h3 className="text-xl">Grammatical notes</h3>
        <p className="mt-2 text-muted-foreground">
          The configured source does not provide grammar for each word, so none is shown here
          rather than guessed. The Quranic Arabic Corpus publishes a reviewed grammatical analysis
          of this verse.
        </p>
        <SourceLine
          className="mt-3"
          href={corpusVerseUrl(verse.surah, verse.ayah)}
          linkLabel="Grammar for this verse"
        >
          Quranic Arabic Corpus (external).
        </SourceLine>
      </div>
    </div>
  );
}

function HistoricalContext({ verse }: { verse: Verse }) {
  const asbab = useQuery(asbabQuery(verse.key));
  const info = useQuery(surahInfoQuery(verse.surah));
  const chapter = getChapter(verse.surah);

  return (
    <div className="space-y-5">
      <Panel
        tone="sourced"
        label="Reported occasion of revelation"
        title={`Asbab al-Nuzul for ${verse.key}`}
      >
        {asbab.isPending ? (
          <LoadingLines />
        ) : asbab.isError ? (
          <ErrorPanel
            message="The occasions-of-revelation source didn't answer, so nothing is shown."
            onRetry={() => void asbab.refetch()}
          />
        ) : asbab.data ? (
          <>
            <p className="rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">
              <strong>Reported, not graded.</strong> This is what al-Wahidi transmitted, with his
              chains of narration. Reports in this work differ in strength, and this app does not
              grade them. Treat it as a report to verify with a teacher, not as settled fact.
            </p>
            <ProseBlocks blocks={asbab.data} previewCount={2} />
            <SourceLine href={ASBAB_SOURCE.viaUrl} linkLabel="Dataset">
              {ASBAB_SOURCE.author}, <em>{ASBAB_SOURCE.work}</em>. {ASBAB_SOURCE.edition}.
              Retrieved from the {ASBAB_SOURCE.via}; check against the published edition.
            </SourceLine>
          </>
        ) : (
          <>
            <p>
              <strong>No report is recorded for this verse</strong> in the configured source
              (al-Wahidi's <em>Asbab al-Nuzul</em>).
            </p>
            <p className="text-muted-foreground">
              Most verses were not revealed in response to a specific recorded event, so this is
              normal. No occasion is suggested here in its place.
            </p>
          </>
        )}
      </Panel>

      <Panel tone="plain" label="Where scholars differ" title="Certainty and disagreement">
        <p>
          More than one occasion is sometimes transmitted for the same verse, and scholars weigh
          the reports differently. When the passage above lists several narrations, read them as
          differing reports rather than one agreed account.
        </p>
        <p className="text-muted-foreground">
          This app cannot yet mark which reports scholars consider authentic, so it labels none of
          them as established.
        </p>
      </Panel>

      <Panel
        tone="sourced"
        label="General surah context"
        title={chapter ? `About Surah ${chapter.name}` : "About this surah"}
      >
        <p className="text-sm text-muted-foreground">
          Background on the whole surah, not on this verse in particular.
          {chapter
            ? ` The source lists it as revealed in ${chapter.place === "makkah" ? "Makkah" : "Madinah"}.`
            : ""}
        </p>
        {info.isPending ? (
          <LoadingLines />
        ) : info.isError ? (
          <ErrorPanel
            message="The surah background didn't load, so nothing is shown."
            onRetry={() => void info.refetch()}
          />
        ) : info.data ? (
          <>
            <ProseBlocks blocks={info.data.blocks} previewCount={4} />
            <SourceLine>
              {info.data.source}, as published by {QURAN_SOURCE.name}. One author's introduction;
              other scholars may date or describe the surah differently.
            </SourceLine>
          </>
        ) : (
          <p>The configured source has no attributed background for this surah.</p>
        )}
      </Panel>
    </div>
  );
}

function Tafsir({ verse }: { verse: Verse }) {
  const [tafsirId, setTafsirId] = useState<number>(TAFSIRS[0].id);
  const selected = TAFSIRS.find((t) => t.id === tafsirId) ?? TAFSIRS[0];
  const tafsir = useQuery(tafsirQuery(selected.id, verse.key));

  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label="Tafsir work" className="flex flex-wrap gap-2">
        {TAFSIRS.map((source) => {
          const active = source.id === selected.id;
          return (
            <button
              key={source.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTafsirId(source.id)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {source.short}
              <span className="ml-1.5 text-xs opacity-75">{source.language === "ar" ? "Arabic" : "English"}</span>
            </button>
          );
        })}
      </div>

      <Panel tone="sourced" label={`${selected.author} · source text`} title={selected.work}>
        <p className="rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">
          <strong>{selected.form}.</strong> This is the source's own text, not a paraphrase or
          summary written by this app. A passage may cover a group of neighbouring verses.
        </p>
        {tafsir.isPending ? (
          <LoadingLines />
        ) : tafsir.isError ? (
          <ErrorPanel
            message="The tafsir source didn't answer, so nothing is shown."
            onRetry={() => void tafsir.refetch()}
          />
        ) : tafsir.data ? (
          <ProseBlocks blocks={tafsir.data.blocks} previewCount={5} />
        ) : (
          <p>
            <strong>No entry for {verse.key}</strong> in this work in the configured source. Try
            another work above.
          </p>
        )}
        <SourceLine
          href={quranComTafsirUrl(verse.key, selected.slug)}
          linkLabel="Read on Quran.com"
        >
          {selected.author}, <em>{selected.work}</em>, on {verse.key}, as published by{" "}
          {QURAN_SOURCE.name}.
        </SourceLine>
      </Panel>
    </div>
  );
}

function DeeperMeaning({ verse }: { verse: Verse }) {
  return (
    <div className="space-y-5">
      <Panel tone="sourced" label="1 · Direct textual meaning" title="What the words say">
        {verse.translations.length > 0 ? (
          verse.translations.map((t) => (
            <blockquote key={t.id} className="border-l-2 border-gold pl-4">
              <p>{t.text}</p>
              <footer className="mt-1 text-sm text-muted-foreground">— {t.name}</footer>
            </blockquote>
          ))
        ) : (
          <p>No translation is available from the configured source.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Start here. Where translators word a phrase differently, the Arabic carries a range of
          meaning: compare them, then read the Tafsir tab for how scholars explain it.
        </p>
      </Panel>

      <Panel tone="personal" label="2 · Reflective lessons — yours, not tafsir" title="What you draw from it">
        <p>
          This app does not write lessons for you, because an unsourced lesson could be mistaken
          for scholarly explanation. Use these questions after reading the tafsir:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>In my own words, what is this verse saying?</li>
          <li>Which word or phrase stood out, and what did the tafsir say about it?</li>
          <li>What did I assume it meant before, and has that changed?</li>
        </ul>
      </Panel>

      <Panel tone="personal" label="3 · Modern application — yours, to check" title="Bringing it into today">
        <ul className="list-disc space-y-2 pl-5">
          <li>Is there one small, concrete thing this verse invites me to do this week?</li>
          <li>Does my idea rest on what the verse and its tafsir actually say?</li>
          <li>What am I unsure about, and whom could I ask?</li>
        </ul>
        <p className="text-sm text-muted-foreground">
          Personal reflections are not authoritative interpretation. Before acting on a new
          understanding or sharing it, check it with a qualified teacher.
        </p>
      </Panel>
    </div>
  );
}

function PracticalReflection({ verse }: { verse: Verse }) {
  const hydrated = useHydrated();
  const study = useStudy();
  const notes = study.notes.filter((n) => n.verseKey === verse.key);

  return (
    <div className="space-y-6">
      <Panel tone="personal" label="Your private notes" title="Write a reflection">
        <NoteComposer verseKey={verse.key} />
      </Panel>
      <section aria-label="Saved reflections for this verse" className="space-y-3">
        <h3 className="text-2xl">Saved for {verseLabel(verse.key)}</h3>
        {!hydrated ? (
          <LoadingLines />
        ) : notes.length === 0 ? (
          <EmptyState title="Nothing written yet">
            Your reflections on this verse will appear here, and in your Reflection Journal.
          </EmptyState>
        ) : (
          notes.map((note) => <NoteItem key={note.id} note={note} />)
        )}
      </section>
    </div>
  );
}

export function StudySections({ verse }: { verse: Verse }) {
  return (
    <Tabs defaultValue="words" className="w-full">
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <TabsList className="h-auto w-max justify-start gap-1 bg-secondary p-1">
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="px-3.5 py-2 text-[0.95rem]">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value="words" className="mt-6">
        <WordByWord verse={verse} />
      </TabsContent>
      <TabsContent value="context" className="mt-6">
        <HistoricalContext verse={verse} />
      </TabsContent>
      <TabsContent value="tafsir" className="mt-6">
        <Tafsir verse={verse} />
      </TabsContent>
      <TabsContent value="meaning" className="mt-6">
        <DeeperMeaning verse={verse} />
      </TabsContent>
      <TabsContent value="reflection" className="mt-6">
        <PracticalReflection verse={verse} />
      </TabsContent>
    </Tabs>
  );
}
