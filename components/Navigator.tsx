/**
 * Navigator component - Dropdowns for selecting translation, book, and chapter range.
 */

import type { Translation, Book } from "@/lib/types.ts";

interface NavigatorProps {
  translations: Translation[];
  books: Book[];
  selectedTranslation: string;
  selectedBook: string;
  startChapter: number;
  endChapter: number;
  maxChapters: number;
  onTranslationChange: (id: string) => void;
  onBookChange: (id: string) => void;
  onStartChapterChange: (n: number) => void;
  onEndChapterChange: (n: number) => void;
  isLoading?: boolean;
}

/**
 * Render navigation dropdowns for Bible passage selection.
 *
 * Shows all English translations sorted alphabetically.
 * Shows book numbers and names (e.g., "01 - Genesis").
 * Has start and end chapter dropdowns for reading a range.
 */
export function Navigator({
  translations,
  books,
  selectedTranslation,
  selectedBook,
  startChapter,
  endChapter,
  maxChapters,
  onTranslationChange,
  onBookChange,
  onStartChapterChange,
  onEndChapterChange,
  isLoading = false,
}: NavigatorProps) {
  return (
    <div class="navigator">
      <div class="navigator-row">
        <div class="navigator-field">
          <label for="translation-select" class="navigator-label">
            Translation
          </label>
          <div class="navigator-select-wrapper">
            <select
              id="translation-select"
              class="navigator-select"
              value={selectedTranslation}
              disabled={isLoading}
              onChange={(e) =>
                onTranslationChange((e.target as HTMLSelectElement).value)}
            >
              {translations.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName} — {t.englishName}
                </option>
              ))}
            </select>
            <svg class="navigator-select-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        <div class="navigator-field">
          <label for="book-select" class="navigator-label">
            Book
          </label>
          <div class="navigator-select-wrapper">
            <select
              id="book-select"
              class="navigator-select"
              value={selectedBook}
              disabled={isLoading}
              onChange={(e) => onBookChange((e.target as HTMLSelectElement).value)}
            >
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {String(book.order).padStart(2, "0")} — {book.commonName}
                </option>
              ))}
            </select>
            <svg class="navigator-select-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        <div class="navigator-field navigator-field-small">
          <label for="start-chapter-select" class="navigator-label">
            From
          </label>
          <div class="navigator-select-wrapper">
            <select
              id="start-chapter-select"
              class="navigator-select"
              value={startChapter.toString()}
              disabled={isLoading}
              onChange={(e) =>
                onStartChapterChange(
                  Number.parseInt((e.target as HTMLSelectElement).value, 10),
                )}
            >
              {Array.from({ length: maxChapters }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n.toString()}>
                  {n}
                </option>
              ))}
            </select>
            <svg class="navigator-select-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        <div class="navigator-field navigator-field-small">
          <label for="end-chapter-select" class="navigator-label">
            To
          </label>
          <div class="navigator-select-wrapper">
            <select
              id="end-chapter-select"
              class="navigator-select"
              value={endChapter.toString()}
              disabled={isLoading}
              onChange={(e) =>
                onEndChapterChange(
                  Number.parseInt((e.target as HTMLSelectElement).value, 10),
                )}
            >
              {Array.from({ length: maxChapters }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n.toString()}>
                  {n}
                </option>
              ))}
            </select>
            <svg class="navigator-select-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Footer component with GitHub link and disclaimer.
 */
export function Footer() {
  return (
    <footer class="app-footer">
      <div class="footer-content">
        <a
          href="https://github.com/njncalub/oneword"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
          <span>github.com/njncalub/oneword</span>
        </a>
        <p class="footer-disclaimer">
          A speed reading practice tool. Best used to supplement, not replace, regular Bible study.
        </p>
      </div>
    </footer>
  );
}
