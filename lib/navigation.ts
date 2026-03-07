/**
 * Pure navigation utilities for word playback.
 *
 * These functions are pure and testable - they take current state
 * and return the new state without side effects.
 */

import { isVerseSentinel } from "./orp.ts";

/**
 * Calculate the next index, skipping sentinel tokens if needed.
 *
 * @param currentIndex - Current word index
 * @param wordsLength - Total number of words
 * @param skipSentinels - Whether to skip sentinel tokens (default: true)
 * @returns The next index to display
 */
export function getNextIndex(
  currentIndex: number,
  wordsLength: number,
  skipSentinels: boolean = true,
): number {
  if (currentIndex >= wordsLength - 1) {
    return currentIndex;
  }
  return currentIndex + 1;
}

/**
 * Calculate the previous index, skipping sentinel tokens.
 *
 * @param currentIndex - Current word index
 * @param words - Array of words to check for sentinels
 * @returns The previous index to display
 */
export function getPreviousIndex(currentIndex: number, words: string[]): number {
  const newIndex = Math.max(0, currentIndex - 1);

  // Skip sentinels when going backward
  let resultIndex = newIndex;
  while (
    resultIndex > 0 &&
    isVerseSentinel(words[resultIndex]) &&
    resultIndex < words.length - 1
  ) {
    resultIndex = resultIndex - 1;
  }
  return resultIndex;
}

/**
 * Calculate the index after seeking back 10 words.
 *
 * @param currentIndex - Current word index
 * @returns The new index after seeking back
 */
export function getSeekBackIndex(currentIndex: number): number {
  return Math.max(0, currentIndex - 10);
}

/**
 * Calculate the index after seeking forward 10 words.
 *
 * @param currentIndex - Current word index
 * @param wordsLength - Total number of words
 * @returns The new index after seeking forward
 */
export function getSeekForwardIndex(
  currentIndex: number,
  wordsLength: number,
): number {
  return Math.min(wordsLength - 1, currentIndex + 10);
}

/**
 * Calculate the index to seek to for play/pause toggle.
 *
 * When starting playback from the end, resets to the beginning.
 * Otherwise, maintains current position.
 *
 * @param currentIndex - Current word index
 * @param isPlaying - Whether playback is currently active
 * @param wordsLength - Total number of words
 * @returns Object with shouldPlay flag and the index to use
 */
export function getPlayPauseIndex(
  currentIndex: number,
  isPlaying: boolean,
  wordsLength: number,
): { shouldPlay: boolean; index: number | null } {
  if (isPlaying) {
    // Pausing - keep current position
    return { shouldPlay: false, index: null };
  } else {
    // Starting playback
    if (currentIndex >= wordsLength - 1) {
      // At end, restart from beginning
      return { shouldPlay: true, index: 0 };
    }
    // Start from current position
    return { shouldPlay: true, index: null };
  }
}

/**
 * Calculate the new WPM after adjusting with arrow keys.
 * Rounds to the nearest multiple of 25.
 *
 * @param currentWpm - Current WPM value
 * @param direction - "up" to increase, "down" to decrease
 * @returns The new WPM value
 */
export function getAdjustedWpm(currentWpm: number, direction: "up" | "down"): number {
  if (direction === "up") {
    return Math.min(1500, Math.ceil((currentWpm + 1) / 25) * 25);
  } else {
    return Math.max(0, Math.floor((currentWpm - 1) / 25) * 25);
  }
}
