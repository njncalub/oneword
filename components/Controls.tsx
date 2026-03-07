/**
 * Controls component - Play/pause, WPM slider, progress display, and navigation.
 */

interface ControlsProps {
  isPlaying: boolean;
  isAtEnd: boolean;
  wpm: number;
  currentIndex: number;
  totalWords: number;
  onPlayPause: () => void;
  onWpmChange: (wpm: number) => void;
  onSeek: (index: number) => void;
  onSeekBack10: () => void;
  onPreviousWord: () => void;
  onNextWord: () => void;
  onSeekForward10: () => void;
  showOrpGuide: boolean;
  onToggleOrpGuide: () => void;
  pauseOnBreaks: boolean;
  onTogglePauseOnBreaks: () => void;
  disabled?: boolean;
}

/**
 * Render playback controls including play/pause, WPM slider, and word navigation.
 */
export function Controls({
  isPlaying,
  isAtEnd,
  wpm,
  currentIndex,
  totalWords,
  onPlayPause,
  onWpmChange,
  onSeek,
  onSeekBack10,
  onPreviousWord,
  onNextWord,
  onSeekForward10,
  showOrpGuide,
  onToggleOrpGuide,
  pauseOnBreaks,
  onTogglePauseOnBreaks,
  disabled = false,
}: ControlsProps) {
  const progressPercent = totalWords > 0
    ? ((currentIndex / totalWords) * 100)
    : 0;

  // Use actual word count for smooth seeking
  const scrubberMax = Math.max(0, totalWords - 1);

  return (
    <div class="controls">
      {/* Progress bar - scrubbable */}
      <div class="progress-container">
        <input
          type="range"
          min="0"
          max={scrubberMax.toString()}
          value={currentIndex.toString()}
          disabled={disabled || totalWords === 0}
          onInput={(e) => {
            const target = e.target as HTMLInputElement;
            const newIndex = Number(target.value);
            onSeek(Math.max(0, Math.min(newIndex, totalWords - 1)));
          }}
          class="progress-scrubber"
          aria-label="Seek through words"
        />
        <div class="progress-bar-visual">
          <div
            class="progress-bar-fill"
            style={`width: ${progressPercent}%`}
          />
        </div>
      </div>

      {/* Word counter */}
      <div class="word-counter">
        {totalWords > 0
          ? `word ${Math.min(currentIndex + 1, totalWords)} of ${totalWords}`
          : "No words loaded"}
      </div>

      {/* Main controls row */}
      <div class="controls-row">
        {/* Seek back 10 words button */}
        <button
          type="button"
          class="control-btn control-btn-small"
          onClick={onSeekBack10}
          disabled={disabled || currentIndex <= 0}
          aria-label="Seek back 10 words"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="11 19 2 12 11 5" />
            <polyline points="22 19 13 12 22 5" />
          </svg>
        </button>

        {/* Previous word button */}
        <button
          type="button"
          class="control-btn control-btn-small"
          onClick={onPreviousWord}
          disabled={disabled || currentIndex <= 0}
          aria-label="Previous word"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Play/Pause button */}
        <button
          type="button"
          class={`control-btn control-btn-main ${isPlaying ? "playing" : ""}`}
          onClick={onPlayPause}
          disabled={disabled || totalWords === 0}
          aria-label={isAtEnd ? "Restart" : isPlaying ? "Pause" : "Play"}
        >
          {isAtEnd
            ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
            )
            : isPlaying
            ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            )
            : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
        </button>

        {/* Next word button */}
        <button
          type="button"
          class="control-btn control-btn-small"
          onClick={onNextWord}
          disabled={disabled || currentIndex >= totalWords - 1}
          aria-label="Next word"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Seek forward 10 words button */}
        <button
          type="button"
          class="control-btn control-btn-small"
          onClick={onSeekForward10}
          disabled={disabled || currentIndex >= totalWords - 1}
          aria-label="Seek forward 10 words"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="13 19 22 12 13 5" />
            <polyline points="2 19 11 12 2 5" />
          </svg>
        </button>
      </div>

      {/* WPM slider */}
      <div class="wpm-container">
        <label for="wpm-slider" class="wpm-label">
          Speed: {wpm} WPM
        </label>
        <input
          id="wpm-slider"
          type="range"
          min="0"
          max="1500"
          step="1"
          value={wpm.toString()}
          disabled={disabled}
          onInput={(e) =>
            onWpmChange(Number((e.target as HTMLInputElement).value))}
          class="wpm-slider"
        />
        <div class="wpm-range-labels">
          <span>0</span>
          <span>1500</span>
        </div>
      </div>

      {/* Keyboard shortcuts hint */}
      <div class="keyboard-hint">
        <span>space · play/pause</span>
        <span>← → · 1 word</span>
        <span>↑ ↓ · speed (×25)</span>
      </div>

      {/* Settings toggle */}
      <div class="settings-toggle">
        <label class="checkbox-label">
          <input
            type="checkbox"
            checked={showOrpGuide}
            onChange={onToggleOrpGuide}
            class="checkbox-input"
          />
          <span class="checkbox-text">Show ORP guide line</span>
        </label>
        <label class="checkbox-label">
          <input
            type="checkbox"
            checked={pauseOnBreaks}
            onChange={onTogglePauseOnBreaks}
            class="checkbox-input"
          />
          <span class="checkbox-text">Smart pauses</span>
        </label>
      </div>
    </div>
  );
}
