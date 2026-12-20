import { Check, Circle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { toDateKey } from "@/lib/progress";
import { studyActions, useHydrated, useStudy } from "@/lib/study-store";
import { verseLabel } from "@/lib/plan";

export function StudiedToggle({ verseKey, size = "default" }: { verseKey: string; size?: "default" | "sm" }) {
  const hydrated = useHydrated();
  const study = useStudy();
  const studied = Boolean(study.studied[verseKey]);

  return (
    <Button
      type="button"
      size={size}
      variant={studied ? "secondary" : "default"}
      disabled={!hydrated}
      aria-pressed={studied}
      aria-label={`${studied ? "Studied" : "Mark as studied"}: ${verseLabel(verseKey)}`}
      onClick={() => {
        const saved = studyActions.setStudied(verseKey, !studied, toDateKey(new Date()));
        if (!saved) toast.error("Your browser didn't save this. Check that storage isn't blocked.");
      }}
    >
      {studied ? <Check aria-hidden="true" /> : <Circle aria-hidden="true" />}
      {studied ? "Studied" : "Mark as studied"}
    </Button>
  );
}
