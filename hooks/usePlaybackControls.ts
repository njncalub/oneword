/**
 * Custom hook for playback control handlers.
 *
 * Provides memoized callback functions for controlling word playback,
 * including play/pause, navigation, and seeking.
 */

import { useCallback } from "preact/hooks";
import {
  getNextIndex,
  getPreviousIndex,
  getSeekBackIndex,
  getSeekForwardIndex,
  getPlayPauseIndex,
} from "@/lib/navigation.ts";

export interface UsePlaybackControlsOptions {
  /** The current word index */
  currentIndex: number;
  /** The array of words */
  words: string[];
  /** Whether playback is currently active */
  isPlaying: boolean;
  /** Function to set the current index */
  setCurrentIndex: (index: number | ((prev: number) => number)) => void;
  /** Function to set the playing state */
  setIsPlaying: (playing: boolean) => void;
  /** Function to set the WPM */
  setWpm: (wpm: number | ((prev: number) => number)) => void;
}

/**
 * Hook that provides memoized playback control handlers.
 *
 * All handlers are stable references that only change when their
 * dependencies change, preventing unnecessary re-renders and
 * avoiding stale closure issues.
 */
export function usePlaybackControls({
  currentIndex,
  words,
  isPlaying,
  setCurrentIndex,
  setIsPlaying,
  setWpm,
}: UsePlaybackControlsOptions) {
  /**
   * Move to the next word
   */
  const moveToNext = useCallback(() => {
    setCurrentIndex((i) => getNextIndex(i, words.length));
  }, [words.length]);

  /**
   * Move to the previous word
   */
  const moveToPrevious = useCallback(() => {
    setCurrentIndex((i) => getPreviousIndex(i, words));
  }, [words]);

  /**
   * Handle play/pause toggle
   */
  const handlePlayPause = useCallback(() => {
    if (words.length === 0) return;

    const { shouldPlay, index } = getPlayPauseIndex(
      currentIndex,
      isPlaying,
      words.length,
    );

    if (index !== null) {
      setCurrentIndex(index);
    }
    setIsPlaying(shouldPlay);
  }, [words.length, isPlaying, currentIndex, setCurrentIndex, setIsPlaying]);

  /**
   * Handle WPM change
   */
  const handleWpmChange = useCallback((newWpm: number) => {
    setWpm(newWpm);
  }, [setWpm]);

  /**
   * Handle seek to position
   */
  const handleSeek = useCallback((index: number) => {
    setCurrentIndex(index);
  }, [setCurrentIndex]);

  /**
   * Handle seek back 10 words
   */
  const handleSeekBack10 = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((i) => getSeekBackIndex(i));
  }, [setIsPlaying, setCurrentIndex]);

  /**
   * Handle seek forward 10 words
   */
  const handleSeekForward10 = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((i) => getSeekForwardIndex(i, words.length));
  }, [setIsPlaying, setCurrentIndex, words.length]);

  /**
   * Handle previous word button
   */
  const handlePreviousWord = useCallback(() => {
    setIsPlaying(false);
    moveToPrevious();
  }, [setIsPlaying, moveToPrevious]);

  /**
   * Handle next word button
   */
  const handleNextWord = useCallback(() => {
    setIsPlaying(false);
    moveToNext();
  }, [setIsPlaying, moveToNext]);

  return {
    moveToNext,
    moveToPrevious,
    handlePlayPause,
    handleWpmChange,
    handleSeek,
    handleSeekBack10,
    handleSeekForward10,
    handlePreviousWord,
    handleNextWord,
  };
}
