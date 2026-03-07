/**
 * Unit tests for navigation utilities.
 */

import { assertEquals } from "jsr:@std/assert@1";
import {
  getNextIndex,
  getPreviousIndex,
  getSeekBackIndex,
  getSeekForwardIndex,
  getPlayPauseIndex,
  getAdjustedWpm,
} from "./navigation.ts";

Deno.test("getNextIndex - returns next index", () => {
  assertEquals(getNextIndex(0, 10), 1);
  assertEquals(getNextIndex(5, 10), 6);
});

Deno.test("getNextIndex - stays at end when at last word", () => {
  assertEquals(getNextIndex(9, 10), 9);
  assertEquals(getNextIndex(99, 100), 99);
});

Deno.test("getPreviousIndex - returns previous index", () => {
  const words = ["word1", "word2", "word3"];
  assertEquals(getPreviousIndex(2, words), 1);
  assertEquals(getPreviousIndex(1, words), 0);
});

Deno.test("getPreviousIndex - skips sentinel tokens", () => {
  const words = ["word1", "|||", "word3"];
  assertEquals(getPreviousIndex(2, words), 0);
});

Deno.test("getPreviousIndex - returns 0 when at beginning", () => {
  const words = ["word1", "word2"];
  assertEquals(getPreviousIndex(0, words), 0);
});

Deno.test("getSeekBackIndex - seeks back 10 words", () => {
  assertEquals(getSeekBackIndex(20), 10);
  assertEquals(getSeekBackIndex(15), 5);
});

Deno.test("getSeekBackIndex - clamps to 0", () => {
  assertEquals(getSeekBackIndex(5), 0);
  assertEquals(getSeekBackIndex(0), 0);
});

Deno.test("getSeekForwardIndex - seeks forward 10 words", () => {
  assertEquals(getSeekForwardIndex(0, 100), 10);
  assertEquals(getSeekForwardIndex(50, 100), 60);
});

Deno.test("getSeekForwardIndex - clamps to end", () => {
  assertEquals(getSeekForwardIndex(95, 100), 99);
  assertEquals(getSeekForwardIndex(99, 100), 99);
});

Deno.test("getPlayPauseIndex - pauses when playing", () => {
  const result = getPlayPauseIndex(5, true, 100);
  assertEquals(result.shouldPlay, false);
  assertEquals(result.index, null);
});

Deno.test("getPlayPauseIndex - plays when paused and not at end", () => {
  const result = getPlayPauseIndex(5, false, 100);
  assertEquals(result.shouldPlay, true);
  assertEquals(result.index, null);
});

Deno.test("getPlayPauseIndex - restarts from beginning when at end", () => {
  const result = getPlayPauseIndex(99, false, 100);
  assertEquals(result.shouldPlay, true);
  assertEquals(result.index, 0);
});

Deno.test("getAdjustedWpm - increases to nearest 25", () => {
  assertEquals(getAdjustedWpm(0, "up"), 25);
  assertEquals(getAdjustedWpm(100, "up"), 125);
  assertEquals(getAdjustedWpm(475, "up"), 500);
});

Deno.test("getAdjustedWpm - decreases to nearest 25", () => {
  assertEquals(getAdjustedWpm(25, "down"), 0);
  assertEquals(getAdjustedWpm(125, "down"), 100);
  assertEquals(getAdjustedWpm(500, "down"), 475);
});

Deno.test("getAdjustedWpm - clamps to 0-1500 range", () => {
  assertEquals(getAdjustedWpm(0, "down"), 0);
  assertEquals(getAdjustedWpm(1475, "up"), 1500);
  assertEquals(getAdjustedWpm(1500, "up"), 1500);
});
