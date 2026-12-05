import type { Word } from "../schema";

// The most words one caption holds: about three lines in the space under the
// stage. Longer sentences break at a comma, or at "|" in the script.
export const MAX_CAPTION_WORDS = 20;

// Splits narration into captions that each carry one idea: they end where
// the script says (`breakAfter`), and only past MAX_CAPTION_WORDS at the last
// comma.
export function captionChunks(words: Word[]): Word[][] {
  const chunks: Word[][] = [];
  let current: Word[] = [];
  const flush = () => {
    if (current.length) chunks.push(current);
    current = [];
  };
  for (const word of words) {
    current.push(word);
    if (word.breakAfter) flush();
    else if (current.length >= MAX_CAPTION_WORDS) {
      const comma = current.findLastIndex((w) => /[,:;]$/.test(w.text));
      const cut = comma >= 0 ? comma + 1 : current.length;
      const rest = current.slice(cut);
      current = current.slice(0, cut);
      flush();
      current = rest;
    }
  }
  flush();
  return chunks;
}
