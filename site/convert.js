// Pure text conversion helpers. No DOM access, no network: safe to test in Node.

/** A character counts as a "letter" for alternation only if it has case. */
function isCased(ch) {
  return ch.toLowerCase() !== ch.toUpperCase();
}

export function toUpper(text) {
  return text.toUpperCase();
}

export function toLower(text) {
  return text.toLowerCase();
}

// Pin the segmentation locale so results do not depend on the browser's language.
const wordSegmenter =
  typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter("en", { granularity: "word" })
    : null;

function capitalizeWord(word) {
  word = word.toLowerCase();
  let offset = 0;
  for (const ch of word) {
    if (isCased(ch)) {
      return word.slice(0, offset) + ch.toUpperCase() + word.slice(offset + ch.length);
    }
    offset += ch.length;
  }
  return word;
}

/**
 * Capitalize the first cased character of each word-like Intl segment.
 * Non-word segments are preserved verbatim. Casing remains locale-independent.
 * Older browsers fall back to letter/mark runs with internal apostrophes.
 */
export function toProper(text) {
  if (!wordSegmenter) {
    return text.replace(/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu, capitalizeWord);
  }
  let out = "";
  for (const { segment, isWordLike } of wordSegmenter.segment(text)) {
    out += isWordLike ? capitalizeWord(segment) : segment;
  }
  return out;
}

/**
 * Alternate the case of cased letters, continuing across words.
 * Spaces, digits, punctuation, emoji and caseless scripts are left as-is
 * and do not advance the pattern.
 *
 *   toAlternating("hello world")       -> "hElLo WoRlD"
 *   toAlternating("hello world", true) -> "HeLlO wOrLd"
 */
export function toAlternating(text, upperFirst = false) {
  let n = 0;
  let out = "";
  for (const ch of text) {
    if (isCased(ch)) {
      const upper = (n % 2 === 0) === upperFirst;
      out += upper ? ch.toUpperCase() : ch.toLowerCase();
      n++;
    } else {
      out += ch;
    }
  }
  return out;
}

export const toAlternatingLowerFirst = (text) => toAlternating(text, false);
export const toAlternatingUpperFirst = (text) => toAlternating(text, true);

/**
 * Give each cased letter an independent 50% chance of being uppercase.
 * Everything else is left as-is. `random` is injectable for tests.
 *
 *   toRandom("hello world") -> e.g. "hElLO wOrld"
 */
export function toRandom(text, random = Math.random) {
  let out = "";
  for (const ch of text) {
    if (isCased(ch)) {
      out += random() < 0.5 ? ch.toUpperCase() : ch.toLowerCase();
    } else {
      out += ch;
    }
  }
  return out;
}

const segmenter =
  typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

/** Count user-perceived characters (an emoji family counts as 1). */
export function countChars(text) {
  if (!segmenter) return [...text].length;
  let n = 0;
  for (const _ of segmenter.segment(text)) n++;
  return n;
}

export function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}
