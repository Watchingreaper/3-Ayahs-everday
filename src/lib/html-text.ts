/** Turns source HTML into plain text blocks, so nothing from a remote source is rendered as markup. */

export interface TextBlock {
  kind: "heading" | "paragraph";
  text: string;
  arabic: boolean;
}

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body: string) => {
    if (body.startsWith("#")) {
      const code = body[1]?.toLowerCase() === "x" ? parseInt(body.slice(2), 16) : Number(body.slice(1));
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED[body.toLowerCase()] ?? match;
  });
}

export function isMostlyArabic(text: string): boolean {
  const arabic = (text.match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return arabic > 0 && arabic >= latin;
}

/** Inline text such as a translation: footnote markers and tags removed. */
export function stripInlineHtml(html: string): string {
  return decodeEntities(html.replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

const HEADING_MARK = "\u0001";

export function htmlToBlocks(html: string): TextBlock[] {
  const marked = html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<h[1-6][^>]*>/gi, `\n${HEADING_MARK}`)
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<\/(p|div|li|blockquote)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  const blocks: TextBlock[] = [];
  for (const line of marked.split("\n")) {
    const heading = line.includes(HEADING_MARK);
    const text = decodeEntities(line.replaceAll(HEADING_MARK, "")).replace(/\s+/g, " ").trim();
    if (!text) continue;
    blocks.push({ kind: heading ? "heading" : "paragraph", text, arabic: isMostlyArabic(text) });
  }
  return blocks;
}
