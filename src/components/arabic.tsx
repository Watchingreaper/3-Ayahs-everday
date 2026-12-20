import { cn } from "@/lib/utils";

/** Arabic text exactly as received from the source, always right-to-left. */
export function ArabicText({
  children,
  className,
  as: Tag = "p",
}: {
  children: string;
  className?: string;
  as?: "p" | "span" | "div";
}) {
  return (
    <Tag lang="ar" dir="rtl" className={cn("arabic-text text-foreground", className)}>
      {children}
    </Tag>
  );
}
