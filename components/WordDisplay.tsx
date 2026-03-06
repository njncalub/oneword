/**
 * WordDisplay component - Pure display component for RSVP reading.
 *
 * Shows a single word with the ORP (Optimal Recognition Point) character
 * highlighted in red. The ORP character always appears at the same horizontal
 * position regardless of word length.
 */

import { splitWordAtOrp } from "@/lib/orp.ts";

interface WordDisplayProps {
  word: string;
  isEmpty?: boolean;
  maxWordLength: number;
  showOrpGuide?: boolean;
  showPlaceholderCursor?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onPlayPause?: () => void;
  isPlaying?: boolean;
  hasWords?: boolean;
}

/**
 * Calculate font size based on max word length.
 * Longer max words = smaller font size to fit everything.
 */
function calculateFontSize(maxWordLength: number): string {
  if (maxWordLength === 0) return "clamp(2.5rem, 8vw, 6rem)";

  // Base font size ranges, scaling down as max word length increases
  // Very short words (1-10 chars): largest font
  if (maxWordLength <= 10) return "clamp(2.5rem, 8vw, 6rem)";
  // Short words (11-15 chars): slightly smaller
  if (maxWordLength <= 15) return "clamp(2rem, 6vw, 5rem)";
  // Medium words (16-20 chars): medium font
  if (maxWordLength <= 20) return "clamp(1.5rem, 4.5vw, 3.5rem)";
  // Long words (21-25 chars): smaller font
  if (maxWordLength <= 25) return "clamp(1.25rem, 3.5vw, 2.5rem)";
  // Very long words (26+ chars): smallest font
  return "clamp(1rem, 2.5vw, 2rem)";
}

/**
 * Display a word with ORP alignment.
 *
 * Uses CSS grid to ensure the ORP character is always centered at the same
 * horizontal position. The left column grows to push the ORP center.
 * Font size is dynamically calculated based on the longest word in the text.
 */
export function WordDisplay({
  word,
  isEmpty = false,
  maxWordLength,
  showOrpGuide = true,
  showPlaceholderCursor = false,
  isFullscreen = false,
  onToggleFullscreen,
  onPlayPause,
  isPlaying = false,
  hasWords = true
}: WordDisplayProps) {
  const { before, orp, after } = splitWordAtOrp(word);
  const fontSize = calculateFontSize(maxWordLength);

  if (isEmpty || !word) {
    if (!showPlaceholderCursor) {
      return (
        <div class="word-display-container">
          {/* Fullscreen button only when no words */}
          {onToggleFullscreen && (
            <button
              class={`fullscreen-toggle ${isFullscreen ? "active" : ""}`}
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              )}
            </button>
          )}
        </div>
      );
    }
    return (
      <div class="word-display-container">
        {/* Fullscreen button - top right */}
        {onToggleFullscreen && (
          <button
            class={`fullscreen-toggle ${isFullscreen ? "active" : ""}`}
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            )}
          </button>
        )}

        <div class="word-display-inner">
          <span class="placeholder-cursor">|</span>
        </div>
      </div>
    );
  }

  return (
    <div
      class="word-display-container"
      onClick={isFullscreen && onPlayPause && hasWords ? onPlayPause : undefined}
      style={isFullscreen ? { cursor: hasWords ? 'pointer' : 'default' } : undefined}
    >
      {/* Fullscreen button - top right */}
      {onToggleFullscreen && (
        <button
          class={`fullscreen-toggle ${isFullscreen ? "active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFullscreen();
          }}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen (Esc)" : "Enter fullscreen"}
        >
          {isFullscreen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
            </svg>
          )}
        </button>
      )}

      <div class="word-display-inner">
        <div class="word-grid" style={`font-size: ${fontSize}`}>
          <span class="word-before">{before}</span>
          <span class="word-orp">{orp}</span>
          <span class="word-after">{after}</span>
        </div>
        {showOrpGuide && <div class="orp-guide-line" />}
      </div>
    </div>
  );
}
