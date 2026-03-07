/**
 * Unit tests for ORP (Optimal Recognition Point) utilities.
 */

import { assertEquals } from "jsr:@std/assert@1";
import {
  getOrpIndex,
  splitWordAtOrp,
  getPauseMultiplier,
  getPauseMultiplierWithSentinel,
  tokenizeVerses,
  isVerseSentinel,
  VERSE_SENTINEL,
} from "./orp.ts";
import type { Verse } from "./types.ts";

Deno.test("getOrpIndex - returns 0 for single character", () => {
  assertEquals(getOrpIndex("a"), 0);
  assertEquals(getOrpIndex("I"), 0);
});

Deno.test("getOrpIndex - returns 1 for short words (2-5 letters)", () => {
  assertEquals(getOrpIndex("at"), 1);
  assertEquals(getOrpIndex("the"), 1);
  assertEquals(getOrpIndex("word"), 1);
  assertEquals(getOrpIndex("hello"), 1);
});

Deno.test("getOrpIndex - returns 2 for medium words (6-9 letters)", () => {
  assertEquals(getOrpIndex("reader"), 2);
  assertEquals(getOrpIndex("instant"), 2);
  assertEquals(getOrpIndex("display"), 2);
});

Deno.test("getOrpIndex - ignores punctuation in length calculation", () => {
  // "word." has 4 letters, should return ORP index 1
  assertEquals(getOrpIndex("word."), 1);

  // "don't" has 4 letters (ignoring apostrophe), should return ORP index 1
  assertEquals(getOrpIndex("don't"), 1);
});

Deno.test("splitWordAtOrp - splits word correctly at ORP", () => {
  const result = splitWordAtOrp("the");

  assertEquals(result.before, "t");
  assertEquals(result.orp, "h");
  assertEquals(result.after, "e");
});

Deno.test("splitWordAtOrp - handles short words", () => {
  const result = splitWordAtOrp("at");

  assertEquals(result.before, "a");
  assertEquals(result.orp, "t");
  assertEquals(result.after, "");
});

Deno.test("splitWordAtOrp - handles long words", () => {
  const result = splitWordAtOrp("recognition");

  // "recognition" has 11 letters, ORP index should be 3
  assertEquals(result.before, "rec");
  assertEquals(result.orp, "o");
  assertEquals(result.after, "gnition");
});

Deno.test("splitWordAtOrp - handles words with punctuation", () => {
  const result = splitWordAtOrp("word.");

  // "word." has 4 letters, ORP at index 1
  assertEquals(result.before, "w");
  assertEquals(result.orp, "o");
  assertEquals(result.after, "rd.");
});

Deno.test("splitWordAtOrp - handles quotes", () => {
  const result = splitWordAtOrp("Israel.'\"");

  // "Israel'" has 7 letters, ORP at index 2
  assertEquals(result.before, "Is");
  assertEquals(result.orp, "r");
  assertEquals(result.after, "ael.'\"");
});

Deno.test("getPauseMultiplier - returns 1.0 for words without punctuation", () => {
  assertEquals(getPauseMultiplier("word"), 1.0);
  assertEquals(getPauseMultiplier("hello"), 1.0);
});

Deno.test("getPauseMultiplier - returns 1.5 for words ending with comma", () => {
  assertEquals(getPauseMultiplier("word,"), 1.5);
  assertEquals(getPauseMultiplier("next,"), 1.5);
});

Deno.test("getPauseMultiplier - returns 2.0 for sentence-ending punctuation", () => {
  assertEquals(getPauseMultiplier("word."), 2.0);
  assertEquals(getPauseMultiplier("word!"), 2.0);
  assertEquals(getPauseMultiplier("word?"), 2.0);
});

Deno.test("getPauseMultiplier - returns 2.0 for colon and semicolon", () => {
  assertEquals(getPauseMultiplier("word:"), 2.0);
  assertEquals(getPauseMultiplier("word;"), 2.0);
});

Deno.test("getPauseMultiplierWithSentinel - returns 2.5 for verse sentinel", () => {
  assertEquals(getPauseMultiplierWithSentinel(VERSE_SENTINEL), 2.5);
});

Deno.test("getPauseMultiplierWithSentinel - delegates to getPauseMultiplier for regular words", () => {
  assertEquals(getPauseMultiplierWithSentinel("word"), 1.0);
  assertEquals(getPauseMultiplierWithSentinel("word."), 2.0);
});

Deno.test("isVerseSentinel - returns true for sentinel token", () => {
  assertEquals(isVerseSentinel(VERSE_SENTINEL), true);
});

Deno.test("isVerseSentinel - returns false for regular words", () => {
  assertEquals(isVerseSentinel("word"), false);
  assertEquals(isVerseSentinel("test"), false);
  assertEquals(isVerseSentinel(""), false);
});

Deno.test("tokenizeVerses - splits verse text into words", () => {
  const verses: Verse[] = [
    { number: 1, text: "In the beginning" },
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, ["In", "the", "beginning"]);
});

Deno.test("tokenizeVerses - inserts sentinel between verses", () => {
  const verses: Verse[] = [
    { number: 1, text: "In the beginning" },
    { number: 2, text: "God created" },
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, ["In", "the", "beginning", VERSE_SENTINEL, "God", "created"]);
});

Deno.test("tokenizeVerses - does not insert sentinel after last verse", () => {
  const verses: Verse[] = [
    { number: 1, text: "In the beginning" },
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result[result.length - 1], "beginning");
});

Deno.test("tokenizeVerses - replaces em-dashes and en-dashes", () => {
  const verses: Verse[] = [
    { number: 1, text: "word—word" },
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, ["word", "word"]);
});

Deno.test("tokenizeVerses - handles separated punctuation (quotes)", () => {
  const verses: Verse[] = [
    { number: 1, text: "Israel.'\"" },
  ];

  const result = tokenizeVerses(verses);

  // Should merge the separated closing quote with the word
  assertEquals(result, ["Israel.'\""]);
});

Deno.test("tokenizeVerses - handles multiple closing brackets/quotes", () => {
  const verses: Verse[] = [
    { number: 1, text: "word)]" },
  ];

  const result = tokenizeVerses(verses);

  // Should merge the closing brackets with the word
  assertEquals(result, ["word)]"]);
});

Deno.test("tokenizeVerses - filters out empty strings", () => {
  const verses: Verse[] = [
    { number: 1, text: "word  word" },  // Double space
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, ["word", "word"]);
  assertEquals(result.length, 2);
});

Deno.test("tokenizeVerses - normalizes unicode spaces", () => {
  const verses: Verse[] = [
    { number: 1, text: "word\u00A0word" },  // Non-breaking space
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, ["word", "word"]);
});

Deno.test("tokenizeVerses - handles empty verse text", () => {
  const verses: Verse[] = [
    { number: 1, text: "" },
  ];

  const result = tokenizeVerses(verses);

  assertEquals(result, []);
});

Deno.test("tokenizeVerses - handles separated closing quote with unicode right single quote", () => {
  const verses: Verse[] = [
    { number: 1, text: "My people Israel.'" },
  ];

  const result = tokenizeVerses(verses);

  // Should merge the separated closing quotes with the word
  // The input has: Israel.' (period, right single quote, straight double quote)
  assertEquals(result, ["My", "people", "Israel.'"]);
});
