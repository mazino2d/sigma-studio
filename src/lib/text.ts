// Shared by the build script and the composition: the same normalisation is
// used to align narration with whisper and to find cue words in a scene.
export const stripPunctuation = (word: string) => word.replace(/^[^\p{L}\p{N}/]+|[^\p{L}\p{N}/]+$/gu, "");
export const normalise = (word: string) => stripPunctuation(word.normalize("NFC").toLowerCase());

// Index of the first word at or after `from` where `phrase` starts.
export function findPhrase(words: string[], phrase: string, from = 0): number {
  const parts = phrase.split(/\s+/).map(normalise);
  const normalised = words.map(normalise);
  for (let i = from; i + parts.length <= words.length; i++) {
    if (parts.every((part, j) => normalised[i + j] === part)) return i;
  }
  return -1;
}
