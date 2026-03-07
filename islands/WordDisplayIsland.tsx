/**
 * WordDisplayIsland - Client component for ORP-aligned word display.
 *
 * Uses JavaScript to calculate exact positioning, ensuring the ORP character
 * is always at the same fixed position (20% from left edge) regardless of
 * word length or font size.
 */

import { useEffect, useRef, useState } from "preact/hooks";
import { splitWordAtOrp } from "@/lib/orp.ts";

interface WordDisplayIslandProps {
  word: string;
  maxWordLength: number;
  showOrpGuide?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onPlayPause?: () => void;
  hasWords?: boolean;
}

/**
 * Calculate font size based on max word length.
 */
function calculateFontSize(maxWordLength: number): string {
  if (maxWordLength === 0) return "clamp(2.5rem, 8vw, 6rem)";

  if (maxWordLength <= 10) return "clamp(2.5rem, 8vw, 6rem)";
  if (maxWordLength <= 15) return "clamp(2rem, 6vw, 5rem)";
  if (maxWordLength <= 20) return "clamp(1.5rem, 4.5vw, 3.5rem)";
  if (maxWordLength <= 25) return "clamp(1.25rem, 3.5vw, 2.5rem)";
  return "clamp(1rem, 2.5vw, 2rem)";
}

/**
 * Calculate the offset needed to position the ORP character at a fixed percentage.
 *
 * The formula is: offset = -(beforeWidth + orpWidth / 2)
 * This ensures the ORP character's center is at the fixed position.
 */
function calculateOrpOffset(
  beforeWidth: number,
  orpWidth: number
): number {
  return -(beforeWidth + orpWidth / 2);
}

export function WordDisplayIsland({
  word,
  maxWordLength,
  showOrpGuide = true,
  isFullscreen = false,
  onToggleFullscreen,
  onPlayPause,
  hasWords = true
}: WordDisplayIslandProps) {
  const { before, orp, after } = splitWordAtOrp(word);
  const fontSize = calculateFontSize(maxWordLength);

  // Refs for measuring element widths
  const beforeRef = useRef<HTMLSpanElement>(null);
  const orpRef = useRef<HTMLSpanElement>(null);

  // State for the calculated offset
  const [orpOffset, setOrpOffset] = useState<number>(0);

  // Calculate offset when word or font size changes
  useEffect(() => {
    if (!beforeRef.current || !orpRef.current) return;

    const updateOffset = () => {
      const beforeWidth = beforeRef.current?.offsetWidth ?? 0;
      const orpWidth = orpRef.current?.offsetWidth ?? 0;
      setOrpOffset(calculateOrpOffset(beforeWidth, orpWidth));
    };

    // Initial calculation
    updateOffset();

    // Recalculate on resize
    const resizeObserver = new ResizeObserver(updateOffset);
    if (beforeRef.current) {
      resizeObserver.observe(beforeRef.current);
    }
    if (orpRef.current) {
      resizeObserver.observe(orpRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [word, fontSize]);

  // Reset offset when word is empty
  useEffect(() => {
    if (!word) {
      setOrpOffset(0);
    }
  }, [word]);

  return (
    <div
      class="word-display-container"
      onClick={isFullscreen && onPlayPause && hasWords ? onPlayPause : undefined}
      style={isFullscreen ? { cursor: hasWords ? 'pointer' : 'default' } : undefined}
    >
      {/* Fullscreen button - top right */}
      {onToggleFullscreen && (
        <button
          type="button"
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
          {/* Invisible spans for width measurement */}
          <span ref={beforeRef} class="word-before-measure">{before}</span>
          <span ref={orpRef} class="word-orp-measure">{orp}</span>

          {/* Visible word container with calculated offset */}
          <div class="word-container" style={`left: ${isFullscreen ? '35%' : '20%'}; transform: translate(${orpOffset}px, -50%)`}>
            <span class="word-before">{before}</span>
            <span class="word-orp">{orp}</span>
            <span class="word-after">{after}</span>
          </div>

          {showOrpGuide && <div class="orp-guide-line" style={`left: ${isFullscreen ? '35%' : '20%'}`} />}
        </div>
      </div>
    </div>
  );
}
