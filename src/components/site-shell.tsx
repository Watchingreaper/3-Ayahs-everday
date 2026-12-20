import { Link } from "@tanstack/react-router";
import { BookOpen, ChartNoAxesColumn, Info, NotebookPen, Sunrise } from "lucide-react";
import type { ReactNode } from "react";

import { StarMark } from "./ornaments";

const NAV = [
  { to: "/", label: "Today", short: "Today", icon: Sunrise, exact: true },
  { to: "/quran", label: "Explore Quran", short: "Explore", icon: BookOpen, exact: false },
  { to: "/journal", label: "Reflection Journal", short: "Journal", icon: NotebookPen, exact: false },
  { to: "/progress", label: "Progress", short: "Progress", icon: ChartNoAxesColumn, exact: false },
  { to: "/about", label: "About", short: "About", icon: Info, exact: false },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header className="border-b border-border bg-background/90 backdrop-blur-sm md:sticky md:top-0 md:z-40">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <StarMark className="size-8 shrink-0 text-gold" />
            <span className="min-w-0 leading-none">
              <span className="block font-display text-2xl font-semibold text-primary">Ayah</span>
              <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Beyond the Words
              </span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.exact, includeSearch: false }}
                    className="rounded-md px-3 py-2 text-[0.95rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    activeProps={{
                      className: "bg-accent text-accent-foreground",
                      "aria-current": "page",
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-28 sm:px-8 md:pb-16">
        {children}
      </main>

      <footer className="border-t border-border pb-24 md:pb-0">
        <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-muted-foreground sm:px-8">
          <p className="max-w-2xl">
            Ayah supports personal study. It does not replace learning with a qualified teacher or
            scholar. Translations are interpretations of meaning, not the Quran itself.
          </p>
          <p className="mt-2">
            <Link to="/about" className="font-medium text-primary underline underline-offset-4">
              Sources and method
            </Link>
          </p>
        </div>
      </footer>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact, includeSearch: false }}
                aria-label={item.label}
                className="flex flex-col items-center gap-1 px-1 py-2.5 text-[0.7rem] font-medium text-muted-foreground"
                activeProps={{ className: "text-primary", "aria-current": "page" }}
              >
                <item.icon aria-hidden="true" className="size-5" />
                {item.short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
