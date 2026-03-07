/**
 * ORP (Optimal Recognition Point) calculation utilities.
 *
 * The ORP is the character index where the eye naturally focuses
 * when reading a word. This position varies based on word length.
 */

import type { Verse, WordAtOrp } from "./types.ts";

/**
 * Get the ORP index for a word based on its length.
 * Returns the 0-based index of the optimal recognition point character.
 *
 * Based on RSVP research, the optimal recognition point is approximately
 * 1/3 to 1/2 of the way into a word, varying by word length.
 *
 * @param word - The word to calculate ORP for
 * @returns The character index (0-based) of the ORP
 */
export function getOrpIndex(word: string): number {
  // Count only letters for length calculation (ignore punctuation)
  const len = word.replace(/[^a-zA-Z]/g, "").length || word.length;

  if (len <= 1) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  if (len <= 13) return 3;
  if (len <= 17) return 4;
  if (len <= 21) return 5;
  if (len <= 25) return 6;
  if (len <= 30) return 7;

  // For very long words (>30 chars), place ORP approximately 1/4 of the way in
  // This prevents the word from becoming too unbalanced on either side
  return Math.floor(len / 4);
}

/**
 * Split a word into three parts: before ORP, the ORP character, and after ORP.
 *
 * @param word - The word to split
 * @returns Object with before, orp, and after strings
 */
export function splitWordAtOrp(word: string): WordAtOrp {
  const orpIndex = getOrpIndex(word);

  return {
    before: word.slice(0, orpIndex),
    orp: word.slice(orpIndex, orpIndex + 1),
    after: word.slice(orpIndex + 1),
  };
}

/**
 * Get the pause multiplier for a word based on its ending punctuation.
 * Longer pauses after certain punctuation improve reading comprehension.
 *
 * @param word - The word to check
 * @returns Multiplier for the base word display time
 */
export function getPauseMultiplier(word: string): number {
  if (word.endsWith(",")) return 1.3;
  if (word.endsWith(".") || word.endsWith("!") || word.endsWith("?")) {
    return 1.6;
  }
  if (word.endsWith(";") || word.endsWith(":")) return 1.6;
  return 1.0;
}

/**
 * The sentinel token used to mark verse boundaries.
 * This receives a special 2.0x pause multiplier when pauses are enabled.
 */
export const VERSE_SENTINEL = "|||";

/**
 * Get the pause multiplier including verse sentinel handling.
 *
 * @param word - The word to check
 * @returns Multiplier for the base word display time
 */
export function getPauseMultiplierWithSentinel(word: string): number {
  if (word === VERSE_SENTINEL) return 2.0;
  return getPauseMultiplier(word);
}

/**
 * Tokenize an array of verses into an array of words for RSVP display.
 *
 * Joins all verse texts with spaces, splits on whitespace, and inserts
 * verse boundary sentinels between verses for pause timing.
 *
 * Handles edge cases like separated punctuation by merging punctuation-only
 * tokens with the preceding word.
 *
 * @param verses - Array of verse objects
 * @returns Array of word strings with verse boundary sentinels
 */
export function tokenizeVerses(verses: Verse[]): string[] {
  const words: string[] = [];

  for (let i = 0; i < verses.length; i++) {
    const verse = verses[i];
    // Replace em-dashes and en-dashes with spaces for proper word separation
    let normalizedText = verse.text.replace(/[—–]/g, " ");

    // Normalize various unicode spaces to regular spaces
    normalizedText = normalizedText.replace(/[\u00A0\u2000-\u200A\u2028\u202F\u205F\u3000\uFEFF]/g, " ");

    // Split verse text on whitespace
    const verseWords = normalizedText.split(/\s+/).filter((w) => w.length > 0);

    // Merge punctuation-only tokens with the preceding word
    const mergedWords: string[] = [];
    for (const word of verseWords) {
      // Check if this is a closing punctuation-only token (quotes, brackets, etc.)
      // This includes straight quotes, unicode quotes, and other closing punctuation
      const isClosingPunctuation = /^['\u2019\u201D\u201C\u2018"\)\]\}\>]+$/.test(word);
      if (isClosingPunctuation && mergedWords.length > 0) {
        // Merge with preceding word
        mergedWords[mergedWords.length - 1] += word;
      } else {
        mergedWords.push(word);
      }
    }

    // Add verse words
    words.push(...mergedWords);

    // Add sentinel between verses (not after the last verse)
    if (i < verses.length - 1) {
      words.push(VERSE_SENTINEL);
    }
  }

  return words;
}

/**
 * Check if a word is a verse sentinel token.
 *
 * @param word - The word to check
 * @returns True if the word is the verse sentinel
 */
export function isVerseSentinel(word: string): boolean {
  return word === VERSE_SENTINEL;
}
