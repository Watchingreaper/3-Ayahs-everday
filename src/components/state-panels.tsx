import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { CloudOff, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { StarMark } from "./ornaments";

export function EmptyState({
  title,
  children,
  action,
  className,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border bg-card/60 px-6 py-10 text-center",
        className,
      )}
    >
      <StarMark className="mx-auto size-7 text-gold" />
      <h3 className="mt-4 text-2xl">{title}</h3>
      {children ? (
        <div className="mx-auto mt-2 max-w-md text-base text-muted-foreground">{children}</div>
      ) : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorPanel({
  title = "This couldn't be loaded",
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="rounded-lg border border-border bg-card px-6 py-8 text-center">
      <CloudOff aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />
      <h3 className="mt-3 text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-base text-muted-foreground">
        {message ??
          "The Quran data source didn't answer. Nothing is shown rather than showing text that might be wrong. Check your connection and try again."}
      </p>
      {onRetry ? (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="py-10">
      <ErrorPanel
        onRetry={() => {
          void router.invalidate();
          reset();
        }}
      />
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="py-10">
      <EmptyState
        title="That verse or surah doesn't exist"
        action={
          <Button asChild>
            <Link to="/quran">Browse the surahs</Link>
          </Button>
        }
      >
        Check the reference: surahs run from 1 to 114, and each has a fixed number of verses.
      </EmptyState>
    </div>
  );
}

/** Attribution line shown beside every piece of sourced content. */
export function SourceLine({
  children,
  href,
  linkLabel,
  className,
}: {
  children: ReactNode;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <p className={cn("text-sm leading-relaxed text-muted-foreground", className)}>
      <span className="font-semibold text-gold-foreground">Source · </span>
      {children}
      {href ? (
        <>
          {" "}
          <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4 hover:no-underline"
          >
            {linkLabel ?? "Open source"}
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </>
      ) : null}
    </p>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="pb-8 pt-10 sm:pt-14">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 text-4xl text-balance sm:text-5xl">{title}</h1>
      {children ? (
        <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</div>
      ) : null}
    </header>
  );
}
