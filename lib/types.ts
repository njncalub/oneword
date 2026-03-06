/**
 * Type definitions for the oneword Bible speed reader app.
 */

/**
 * Bible translation metadata
 */
export interface Translation {
  id: string;
  name: string;
  englishName: string;
  shortName: string;
  language: string;
  languageEnglishName: string;
}

/**
 * Bible book metadata
 */
export interface Book {
  id: string;
  name: string;
  commonName: string;
  numberOfChapters: number;
  order: number;
}

/**
 * Single verse with text
 */
export interface Verse {
  number: number;
  text: string;
}

/**
 * Complete chapter data
 */
export interface Chapter {
  translation: Translation;
  book: Book;
  chapterNumber: number;
  verses: Verse[];
  nextChapterApiLink: string | null;
  previousChapterApiLink: string | null;
}

/**
 * Reader state interface
 */
export interface ReaderState {
  translation: string;
  bookId: string;
  chapter: number;
  words: string[];
  currentIndex: number;
  isPlaying: boolean;
  wpm: number;
}

/**
 * Word split at ORP for display
 */
export interface WordAtOrp {
  before: string;
  orp: string;
  after: string;
}
