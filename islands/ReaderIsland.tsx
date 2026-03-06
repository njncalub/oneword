/**
 * ReaderIsland - Main interactive component for the speed reader.
 *
 * Contains all state management and playback logic including:
 * - Fetching translations, books, and chapters
 * - Word playback with pause multipliers
 * - Keyboard shortcuts
 * - WPM adjustment
 * - URL permalink support
 */

import { useEffect, useRef, useState } from "preact/hooks";
import { WordDisplay } from "@/components/WordDisplay.tsx";
import { Navigator, Footer } from "@/components/Navigator.tsx";
import { Controls } from "@/components/Controls.tsx";
import type { Translation, Book } from "@/lib/types.ts";
import {
  tokenizeVerses,
  getPauseMultiplierWithSentinel,
  isVerseSentinel,
  VERSE_SENTINEL,
} from "@/lib/orp.ts";

const DEFAULT_TRANSLATION = "BSB";
const DEFAULT_BOOK = "GEN";
const DEFAULT_START_CHAPTER = 1;
const DEFAULT_END_CHAPTER = 1;
const DEFAULT_WPM = 500;

/**
 * Get URL query parameters as an object (client-side only)
 */
function getUrlParams(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }
  const params = new URLSearchParams(window.location.search);
  const result: Record<string, string> = {};
  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  return result;
}

/**
 * Update URL query parameters without page reload (client-side only)
 */
function updateUrlParams(params: Record<string, string | number | null>) {
  if (typeof window === "undefined") {
    return;
  }
  const url = new URL(window.location.href);

  // Update or remove each parameter
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  // Update URL without reloading
  window.history.replaceState({}, "", url.toString());
}

export function ReaderIsland() {
  // Data state
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [maxChapters, setMaxChapters] = useState(50);

  // Selection state - initialize from defaults, will sync with URL on mount
  const [selectedTranslation, setSelectedTranslation] = useState(DEFAULT_TRANSLATION);
  const [selectedBook, setSelectedBook] = useState(DEFAULT_BOOK);
  const [startChapter, setStartChapter] = useState(DEFAULT_START_CHAPTER);
  const [endChapter, setEndChapter] = useState(DEFAULT_END_CHAPTER);

  // Reader state
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(DEFAULT_WPM);
  const [maxWordLength, setMaxWordLength] = useState(0);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showOrpGuide, setShowOrpGuide] = useState(false);
  const [pauseOnBreaks, setPauseOnBreaks] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPlaceholderCursor, setShowPlaceholderCursor] = useState(false);

  // Refs for timeout management
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Initialize state from URL params on mount (client-side only)
   */
  useEffect(() => {
    const urlParams = getUrlParams();

    if (urlParams.translation) {
      setSelectedTranslation(urlParams.translation);
    }
    if (urlParams.book) {
      setSelectedBook(urlParams.book);
    }
    if (urlParams.start) {
      setStartChapter(Number.parseInt(urlParams.start, 10));
    }
    if (urlParams.end) {
      setEndChapter(Number.parseInt(urlParams.end, 10));
    }
    if (urlParams.speed) {
      setWpm(Number.parseInt(urlParams.speed, 10));
    }
    if (urlParams.guide !== undefined) {
      setShowOrpGuide(urlParams.guide === "true" || urlParams.guide === "1");
    }
    if (urlParams.pauses !== undefined) {
      setPauseOnBreaks(urlParams.pauses === "true" || urlParams.pauses === "1");
    }
    if (urlParams.cursor !== undefined) {
      setShowPlaceholderCursor(urlParams.cursor === "true" || urlParams.cursor === "1");
    }

    setIsInitialized(true);
  }, []);

  /**
   * Update URL when key state changes (after initialization)
   */
  useEffect(() => {
    if (!isInitialized) return;
    updateUrlParams({
      translation: selectedTranslation,
      book: selectedBook,
      start: startChapter,
      end: endChapter,
      speed: wpm,
      guide: showOrpGuide ? "true" : "false",
      pauses: pauseOnBreaks ? "true" : "false",
      cursor: showPlaceholderCursor ? "true" : "false",
    });
  }, [selectedTranslation, selectedBook, startChapter, endChapter, wpm, showOrpGuide, pauseOnBreaks, showPlaceholderCursor, isInitialized]);

  /**
   * Fetch translations on mount
   */
  useEffect(() => {
    async function fetchTranslations() {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch("/api/translations");
        if (!response.ok) {
          throw new Error(`Failed to fetch translations: ${response.statusText}`);
        }
        const data = await response.json();
        setTranslations(data);

        // Get URL params for initial load
        const urlParams = getUrlParams();
        const initialTranslation = urlParams.translation || selectedTranslation;
        const initialBook = urlParams.book || selectedBook;
        const initialStart = Number.parseInt(urlParams.start || String(startChapter), 10);
        const initialEnd = Number.parseInt(urlParams.end || String(endChapter), 10);

        // Fetch books for the translation
        await fetchBooks(initialTranslation);

        // Fetch initial chapter range
        await fetchChapterRange(
          initialTranslation,
          initialBook,
          initialStart,
          initialEnd,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTranslations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Fetch books for a translation
   */
  async function fetchBooks(translation: string) {
    try {
      setError(null);
      const response = await fetch(`/api/books?translation=${translation}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch books: ${response.statusText}`);
      }
      const data = await response.json();
      setBooks(data);

      // Update max chapters based on first book
      if (data.length > 0) {
        setMaxChapters(data[0].numberOfChapters);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    }
  }

  /**
   * Fetch a range of chapters and tokenize into words
   */
  async function fetchChapterRange(
    translation: string,
    book: string,
    start: number,
    end: number,
  ) {
    try {
      setIsLoading(true);
      setError(null);

      // Ensure start <= end
      const actualStart = Math.min(start, end);
      const actualEnd = Math.max(start, end);

      // Fetch all chapters in range
      const allVerses: unknown[] = [];
      for (let chapter = actualStart; chapter <= actualEnd; chapter++) {
        const response = await fetch(
          `/api/chapter?translation=${translation}&book=${book}&chapter=${chapter}`,
        );
        if (!response.ok) {
          throw new Error(
            `Failed to fetch chapter ${chapter}: ${response.statusText}`,
          );
        }
        const data = await response.json();
        if (data.verses && data.verses.length > 0) {
          allVerses.push(...data.verses);
        }

        // Update max chapters from the first successful response
        if (chapter === actualStart && data.book?.numberOfChapters) {
          setMaxChapters(data.book.numberOfChapters);
        }
      }

      const tokenized = tokenizeVerses(allVerses);
      setWords(tokenized);
      setCurrentIndex(0);
      setIsPlaying(false);

      // Calculate max word length (excluding sentinel tokens)
      const maxLength = Math.max(
        0,
        ...tokenized
          .filter((w) => !isVerseSentinel(w))
          .map((w) => w.length)
      );
      setMaxWordLength(maxLength);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      setWords([]);
      setCurrentIndex(0);
      setMaxWordLength(0);
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * Playback timer management
   */
  useEffect(() => {
    // Don't advance if WPM is 0 (paused mode)
    if (wpm === 0) {
      return;
    }

    if (isPlaying && words.length > 0 && currentIndex < words.length) {
      const currentWord = words[currentIndex];

      // Calculate pause multiplier
      let pauseMultiplier: number;
      if (isVerseSentinel(currentWord)) {
        // Sentinel (verse boundary) always has a pause
        pauseMultiplier = getPauseMultiplierWithSentinel(currentWord);
      } else if (pauseOnBreaks) {
        // Use pause multipliers for punctuation when enabled
        pauseMultiplier = getPauseMultiplierWithSentinel(currentWord);
      } else {
        // No pauses on breaks - just base timing
        pauseMultiplier = 1.0;
      }

      const baseInterval = (60 / wpm) * 1000; // ms per word
      const interval = baseInterval * pauseMultiplier;

      const timeout = setTimeout(() => {
        if (isVerseSentinel(currentWord)) {
          // Skip sentinel silently
          moveToNext();
        } else {
          moveToNext();
        }
      }, interval);

      timeoutRef.current = timeout;

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    } else if (currentIndex >= words.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentIndex, wpm, words, pauseOnBreaks]);

  /**
   * Move to the next word
   */
  function moveToNext() {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsPlaying(false);
    }
  }

  /**
   * Move to the previous word
   */
  function moveToPrevious() {
    const newIndex = Math.max(0, currentIndex - 1);
    setCurrentIndex(newIndex);

    // Skip sentinels when going backward
    while (
      newIndex > 0 &&
      isVerseSentinel(words[newIndex]) &&
      newIndex < words.length - 1
    ) {
      setCurrentIndex(newIndex - 1);
      break;
    }
  }

  /**
   * Handle play/pause toggle
   */
  function handlePlayPause() {
    if (words.length === 0) return;

    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentIndex >= words.length - 1) {
        setCurrentIndex(0);
      }
      setIsPlaying(true);
    }
  }

  /**
   * Handle WPM change
   */
  function handleWpmChange(newWpm: number) {
    setWpm(newWpm);
  }

  /**
   * Handle seek to position
   */
  function handleSeek(index: number) {
    setCurrentIndex(index);
  }

  /**
   * Handle translation change
   */
  async function handleTranslationChange(translationId: string) {
    setIsPlaying(false);
    setSelectedTranslation(translationId);
    await fetchBooks(translationId);

    // Reset to first book and chapter 1-1
    if (books.length > 0) {
      const firstBook = books[0];
      setSelectedBook(firstBook.id);
      setStartChapter(1);
      setEndChapter(1);
      await fetchChapterRange(translationId, firstBook.id, 1, 1);
    }
  }

  /**
   * Handle book change
   */
  async function handleBookChange(bookId: string) {
    setIsPlaying(false);
    setSelectedBook(bookId);
    setStartChapter(1);
    setEndChapter(1);

    // Find the book to get max chapters
    const book = books.find((b) => b.id === bookId);
    if (book) {
      setMaxChapters(book.numberOfChapters);
      await fetchChapterRange(selectedTranslation, bookId, 1, 1);
    }
  }

  /**
   * Handle start chapter change
   */
  async function handleStartChapterChange(chapter: number) {
    setIsPlaying(false);
    setStartChapter(chapter);

    // Ensure end chapter is not before start
    if (endChapter < chapter) {
      setEndChapter(chapter);
    }

    await fetchChapterRange(selectedTranslation, selectedBook, chapter, endChapter);
  }

  /**
   * Handle end chapter change
   */
  async function handleEndChapterChange(chapter: number) {
    setIsPlaying(false);
    setEndChapter(chapter);

    // Ensure start chapter is not after end
    if (startChapter > chapter) {
      setStartChapter(chapter);
    }

    await fetchChapterRange(selectedTranslation, selectedBook, startChapter, chapter);
  }

  /**
   * Handle seek back 10 words
   */
  function handleSeekBack10() {
    setIsPlaying(false);
    setCurrentIndex((i) => Math.max(0, i - 10));
  }

  /**
   * Handle seek forward 10 words
   */
  function handleSeekForward10() {
    setIsPlaying(false);
    setCurrentIndex((i) => Math.min(words.length - 1, i + 10));
  }

  /**
   * Handle previous word button
   */
  function handlePreviousWord() {
    handlePreviousWordCore();
  }

  function handlePreviousWordCore() {
    setIsPlaying(false);
    moveToPrevious();
  }

  /**
   * Handle next word button
   */
  function handleNextWord() {
    handleNextWordCore();
  }

  function handleNextWordCore() {
    setIsPlaying(false);
    moveToNext();
  }

  /**
   * Keyboard shortcuts
   */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key) {
        case " ":
          e.preventDefault();
          handlePlayPause();
          break;
        case "ArrowLeft":
          e.preventDefault();
          setCurrentIndex((i) => Math.max(0, i - 1));
          setIsPlaying(false);
          break;
        case "ArrowRight":
          e.preventDefault();
          setCurrentIndex((i) => Math.min(words.length - 1, i + 1));
          setIsPlaying(false);
          break;
        case "ArrowUp":
          e.preventDefault();
          setWpm((w) => Math.min(1000, w + 1));
          break;
        case "ArrowDown":
          e.preventDefault();
          setWpm((w) => Math.max(0, w - 1));
          break;
        case "Escape":
          e.preventDefault();
          if (isFullscreen) {
            setIsFullscreen(false);
          }
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [words.length, isFullscreen]);

  /**
   * Get current display word (skip sentinels)
   */
  const currentWord = words[currentIndex] && !isVerseSentinel(words[currentIndex])
    ? words[currentIndex]
    : "";
  const displayWord = currentWord || "";
  const isEmpty = !displayWord;

  return (
    <div class={`reader-container ${isFullscreen ? "fullscreen-mode" : ""}`}>
      {/* Error display */}
      {error && (
        <div class="error-banner">
          <span>{error}</span>
          <button
            class="error-dismiss"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* Navigator */}
      {!isFullscreen && (
        <Navigator
          translations={translations}
          books={books}
          selectedTranslation={selectedTranslation}
          selectedBook={selectedBook}
          startChapter={startChapter}
          endChapter={endChapter}
          maxChapters={maxChapters}
          onTranslationChange={handleTranslationChange}
          onBookChange={handleBookChange}
          onStartChapterChange={handleStartChapterChange}
          onEndChapterChange={handleEndChapterChange}
          isLoading={isLoading}
        />
      )}

      {/* Word Display */}
      <div class="word-display-wrapper">
        <WordDisplay
          word={displayWord}
          isEmpty={isEmpty}
          maxWordLength={maxWordLength}
          showOrpGuide={showOrpGuide}
          showPlaceholderCursor={showPlaceholderCursor}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          onPlayPause={handlePlayPause}
          isPlaying={isPlaying}
          hasWords={words.length > 0}
        />
      </div>

      {/* Controls */}
      {!isFullscreen && (
        <Controls
          isPlaying={isPlaying}
          wpm={wpm}
          currentIndex={currentIndex}
          totalWords={words.filter((w) => !isVerseSentinel(w)).length}
          onPlayPause={handlePlayPause}
          onWpmChange={handleWpmChange}
          onSeek={handleSeek}
          onSeekBack10={handleSeekBack10}
          onPreviousWord={handlePreviousWord}
          onNextWord={handleNextWord}
          onSeekForward10={handleSeekForward10}
          showOrpGuide={showOrpGuide}
          onToggleOrpGuide={() => setShowOrpGuide(!showOrpGuide)}
          pauseOnBreaks={pauseOnBreaks}
          onTogglePauseOnBreaks={() => setPauseOnBreaks(!pauseOnBreaks)}
          showPlaceholderCursor={showPlaceholderCursor}
          onTogglePlaceholderCursor={() => setShowPlaceholderCursor(!showPlaceholderCursor)}
          disabled={isLoading || words.length === 0}
        />
      )}

      {/* Footer */}
      {!isFullscreen && <Footer />}
    </div>
  );
}
