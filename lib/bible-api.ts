/**
 * HelloAO Bible API client.
 *
 * Provides typed fetch functions for accessing Bible data from
 * https://bible.helloao.org - no API key required, full CORS support.
 */

import type { Translation, Book, Chapter, Verse } from "./types.ts";

const API_BASE = "https://bible.helloao.org/api";

/**
 * Fetch all English Bible translations.
 *
 * Returns all available English translations from HelloAO,
 * sorted alphabetically by short name.
 *
 * @throws {Error} If the fetch fails or returns invalid data
 * @returns Array of English translations
 */
export async function getTranslations(): Promise<Translation[]> {
  try {
    const response = await fetch(`${API_BASE}/available_translations.json`);

    if (!response.ok) {
      throw new Error(`Failed to fetch translations: ${response.statusText}`);
    }

    const json = await response.json();

    // The API returns { translations: [...] }
    const allTranslations = json.translations;

    if (!Array.isArray(allTranslations)) {
      throw new Error("Invalid translations response: expected array in translations property");
    }

    // Filter to only English translations
    const data = allTranslations.filter((t: { language: string }) =>
      t.language === "eng"
    );

    const translations: Translation[] = data.map((item) => ({
      id: item.id || item.shortName,
      name: item.name || item.englishName,
      englishName: item.englishName || item.name,
      shortName: item.shortName || item.id,
      language: item.language || "unknown",
      languageEnglishName: item.languageEnglishName || item.language,
    }));

    // Sort alphabetically by short name
    return translations.sort((a, b) => a.shortName.localeCompare(b.shortName));
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to fetch translations: ${error.message}`);
    }
    throw new Error("Failed to fetch translations: unknown error");
  }
}

/**
 * Fetch all books for a specific translation.
 *
 * @param translation - Translation ID (e.g., "BSB", "KJV")
 * @throws {Error} If the fetch fails or returns invalid data
 * @returns Array of books sorted by order
 */
export async function getBooks(translation: string): Promise<Book[]> {
  try {
    const response = await fetch(`${API_BASE}/${translation}/books.json`);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch books for ${translation}: ${response.statusText}`,
      );
    }

    const json = await response.json();

    // The API returns { books: [...] }
    const data = json.books;

    if (!Array.isArray(data)) {
      throw new Error("Invalid books response: expected array in books property");
    }

    const books: Book[] = data.map((item) => ({
      id: item.id || item.name,
      name: item.name || item.commonName,
      commonName: item.commonName || item.name,
      numberOfChapters: item.numberOfChapters || 0,
      order: item.order || 999,
    }));

    // Sort by order field
    return books.sort((a, b) => a.order - b.order);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `Failed to fetch books for ${translation}: ${error.message}`,
      );
    }
    throw new Error("Failed to fetch books: unknown error");
  }
}

/**
 * Fetch a specific chapter from the Bible.
 *
 * @param translation - Translation ID (e.g., "BSB", "KJV")
 * @param book - Book ID (e.g., "GEN", "JHN")
 * @param chapter - Chapter number (1-based)
 * @throws {Error} If the fetch fails or returns invalid data
 * @returns Chapter object with translation, book, and verses
 */
export async function getChapter(
  translation: string,
  book: string,
  chapter: number,
): Promise<Chapter> {
  try {
    const response = await fetch(
      `${API_BASE}/${translation}/${book}/${chapter}.json`,
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch ${translation} ${book} ${chapter}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    // Extract verses from the complex response structure
    // The API returns { chapter: { content: [...] } } where content has verse items
    const content = data.chapter?.content || [];
    const verses: Verse[] = [];

    for (const item of content) {
      if (item?.type === "verse" && typeof item.number === "number") {
        // Build text from content array
        const textParts: string[] = [];
        if (Array.isArray(item.content)) {
          for (const part of item.content) {
            if (typeof part === "string") {
              textParts.push(part);
            } else if (part && typeof part === "object") {
              // Handle different content part types
              if (part.type === "lineBreak") {
                // Add a space for line breaks between parts
                if (textParts.length > 0 && !textParts[textParts.length - 1].endsWith(" ")) {
                  textParts[textParts.length - 1] += " ";
                }
              } else if (typeof part.text === "string") {
                // Check if this part is just punctuation (or starts with punctuation)
                // If so, append to previous part without space to keep them together
                const isPunctuationOnly = /^[^a-zA-Z0-9]+$/.test(part.text);
                const startsWithPunctuation = /^[^a-zA-Z0-9]/.test(part.text);

                if (isPunctuationOnly && textParts.length > 0) {
                  // Punctuation only - append to previous part directly
                  textParts[textParts.length - 1] += part.text;
                } else if (startsWithPunctuation && textParts.length > 0) {
                  // Starts with punctuation (like quotes) - append without space
                  textParts[textParts.length - 1] += part.text;
                } else {
                  textParts.push(part.text);
                }
              }
            }
          }
        } else if (typeof item.content === "string") {
          textParts.push(item.content);
        }

        // Join parts with spaces and trim
        const text = textParts.join(" ").trim();

        verses.push({
          number: item.number,
          text,
        });
      }
    }

    return {
      translation: {
        id: data.translation?.id || translation,
        name: data.translation?.name || "",
        englishName: data.translation?.englishName || "",
        shortName: data.translation?.shortName || translation,
        language: data.translation?.language || "",
        languageEnglishName: data.translation?.languageEnglishName || "",
      },
      book: {
        id: data.book?.id || book,
        name: data.book?.name || "",
        commonName: data.book?.commonName || "",
        numberOfChapters: data.book?.numberOfChapters || 0,
        order: data.book?.order || 0,
      },
      chapterNumber: data.chapter?.number || chapter,
      verses,
      nextChapterApiLink: data.nextChapterApiLink || null,
      previousChapterApiLink: data.previousChapterApiLink || null,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `Failed to fetch chapter ${translation} ${book} ${chapter}: ${error.message}`,
      );
    }
    throw new Error("Failed to fetch chapter: unknown error");
  }
}
