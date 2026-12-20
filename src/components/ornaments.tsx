import { cn } from "@/lib/utils";

/** Eight-point star (khatim), the app's one recurring geometric motif. */
export function StarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-6", className)} fill="none">
      <g stroke="currentColor" strokeWidth="1.5">
        <rect x="8" y="8" width="16" height="16" />
        <rect x="8" y="8" width="16" height="16" transform="rotate(45 16 16)" />
      </g>
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center gap-4 text-gold", className)}>
      <span className="h-px flex-1 bg-border" />
      <StarMark className="size-4" />
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
