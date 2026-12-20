import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { TextBlock } from "@/lib/html-text";

import { ArabicText } from "./arabic";

/** Source text rendered as plain paragraphs; long passages start collapsed. */
export function ProseBlocks({ blocks, previewCount = 5 }: { blocks: TextBlock[]; previewCount?: number }) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = blocks.length > previewCount + 1;
  const shown = collapsible && !expanded ? blocks.slice(0, previewCount) : blocks;

  return (
    <div>
      <div className="space-y-4">
        {shown.map((block, index) =>
          block.arabic ? (
            <ArabicText
              key={index}
              className={block.kind === "heading" ? "text-2xl font-bold" : "text-xl sm:text-2xl"}
            >
              {block.text}
            </ArabicText>
          ) : block.kind === "heading" ? (
            <h4 key={index} className="pt-2 font-display text-xl font-semibold">
              {block.text}
            </h4>
          ) : (
            <p key={index} className="max-w-[68ch] break-words">
              {block.text}
            </p>
          ),
        )}
      </div>
      {collapsible ? (
        <Button
          variant="link"
          className="mt-3 h-auto p-0 text-base"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : "Read the full passage"}
        </Button>
      ) : null}
    </div>
  );
}
