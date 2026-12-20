import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Divider } from "@/components/ornaments";
import { PageHeader, SourceLine } from "@/components/state-panels";
import { ASBAB_SOURCE, QURAN_SOURCE, TAFSIRS, TRANSLATIONS } from "@/lib/sources";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About, sources and method | Ayah — Beyond the Words" },
      {
        name: "description",
        content: "Where Ayah's Quran text, translations, tafsir and historical context come from, how they are shown, and what the app does not do.",
      },
      { property: "og:title", content: "About, sources and method | Ayah" },
      { property: "og:description", content: "The sources behind every verse and explanation, and the limits of the app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="max-w-[68ch] space-y-3">
      <h2 className="text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function AboutPage() {
  return (
    <div>
      <PageHeader eyebrow="About" title="Sources and method">
        <p>
          Ayah helps a beginner study three verses a day. It shows published material with its
          source, and writes none of its own.
        </p>
      </PageHeader>

      <div className="space-y-10">
        <section className="max-w-[68ch] rounded-lg border border-gold/40 bg-gold-soft/40 p-6">
          <h2 className="text-3xl">An aid to study, not a scholar</h2>
          <p className="mt-3">
            This app supports personal study. It does not replace learning with a qualified
            teacher or scholar, and it is not a source of religious rulings. If something here
            is unclear or seems to conflict with what you have learned, ask someone qualified.
          </p>
        </section>

        <Section title="How content is handled">
          <ul className="list-disc space-y-2 pl-5">
            <li>Quran text, translations, tafsir and reports are fetched from the sources below and shown as received. The app does not generate, summarise or reword them.</li>
            <li>If a source can't be reached, or has nothing for a verse, the app says so and shows nothing in its place.</li>
            <li>An occasion of revelation is shown only when the configured work records one. Reports are labelled as reported, not as established, because the app cannot grade them.</li>
            <li>Reflection prompts and your own notes are kept visually separate from tafsir and are labelled as personal.</li>
            <li>Per-word grammar is not shown, because the configured source does not provide it.</li>
          </ul>
        </Section>

        <Section title="Quran text">
          <p>Arabic text in the {QURAN_SOURCE.script}, word-by-word glosses and transliteration.</p>
          <SourceLine href={QURAN_SOURCE.docsUrl} linkLabel="API documentation">{QURAN_SOURCE.name}.</SourceLine>
        </Section>

        <Section title="Translations">
          <p>
            Translations are interpretations of the meaning in another language. They are not
            the Quran itself, and translators differ in wording and emphasis.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            {TRANSLATIONS.map((t) => (
              <li key={t.id}>{t.name}</li>
            ))}
          </ul>
          <SourceLine href={QURAN_SOURCE.url} linkLabel="Quran.com">As published by {QURAN_SOURCE.name}.</SourceLine>
        </Section>

        <Section title="Tafsir">
          <ul className="space-y-3">
            {TAFSIRS.map((t) => (
              <li key={t.id} className="rounded-lg border border-border bg-card p-4">
                <p className="font-semibold">{t.author} — <em>{t.work}</em></p>
                <p className="text-sm text-muted-foreground">{t.form}.</p>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            Arabic works are shown in Arabic only. The app does not machine-translate them.
          </p>
          <SourceLine href={QURAN_SOURCE.url} linkLabel="Quran.com">As published by {QURAN_SOURCE.name}.</SourceLine>
        </Section>

        <Section title="Historical context">
          <p>
            Occasions of revelation come from {ASBAB_SOURCE.author}'s <em>{ASBAB_SOURCE.work}</em>.
            {" "}{ASBAB_SOURCE.edition}. The text is read from an open dataset rather than from the
            publisher directly, so check it against the published edition before relying on it.
          </p>
          <SourceLine href={ASBAB_SOURCE.viaUrl} linkLabel="Dataset">{ASBAB_SOURCE.via}.</SourceLine>
          <SourceLine href={ASBAB_SOURCE.publisherUrl} linkLabel="altafsir.com">Royal Aal al-Bayt Institute for Islamic Thought.</SourceLine>
          <p>General surah background is shown with the author named by {QURAN_SOURCE.name}.</p>
        </Section>

        <Section title="Your data">
          <p>
            Progress and reflections are stored only in this browser, on this device. There are
            no accounts, and nothing you write is sent anywhere.
          </p>
        </Section>

        <Divider />
      </div>
    </div>
  );
}
