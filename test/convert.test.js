import { test } from "node:test";
import assert from "node:assert/strict";
import {
  toUpper,
  toLower,
  toProper,
  toAlternatingLowerFirst as altLower,
  toAlternatingUpperFirst as altUpper,
  toRandom,
  countChars,
  countWords,
} from "../site/convert.js";

test("upper and lower case", () => {
  assert.equal(toUpper("Hello, World! 123"), "HELLO, WORLD! 123");
  assert.equal(toLower("Hello, World! 123"), "hello, world! 123");
});

test("proper: normalizes casing without name or title exceptions", () => {
  assert.equal(toProper("hELLO wORLD"), "Hello World");
  assert.equal(toProper("the lord of the rings"), "The Lord Of The Rings");
  assert.equal(toProper("NASA iPhone McDonald O'Neill"), "Nasa Iphone Mcdonald O'neill");
});

test("proper: preserves internal apostrophes but capitalizes quoted words", () => {
  assert.equal(toProper("DON'T STOP rock’n’roll 'HELLO' ‘WORLD’"), "Don't Stop Rock’n’roll 'Hello' ‘World’");
});

test("proper: separators and formatting are preserved", () => {
  assert.equal(toProper("  MOTHER-in-LAW\n123abc foo_bar\tHELLO/WORLD 👨‍👩‍👧bye!"),
    "  Mother-In-Law\n123Abc Foo_bar\tHello/World 👨‍👩‍👧Bye!");
});

test("proper: Unicode letters, combining marks and caseless scripts", () => {
  assert.equal(toProper("élÈVE e\u0301COLE ПРИВЕТ ΟΣ ΣΟΣ 漢字"), "Élève E\u0301cole Привет Ος Σος 漢字");
  assert.equal(toProper("漢字abc 𐐨𐐀"), "漢字Abc 𐐀𐐨");
});

test("proper: uses locale-independent uppercase mappings, including expansion", () => {
  assert.equal(toProper("istanbul I ßETA ǳURO"), "Istanbul I SSeta Ǳuro");
  assert.equal(toProper("ﬁsh"), "FIsh");
});

test("proper: cased symbols in word-like segments are capitalized", () => {
  assert.equal(toProper("Ⅻ ROMAN Ⓐ ⓑ"), "Ⅻ Roman Ⓐ Ⓑ");
});

test("proper: Intl word boundaries keep digits, underscores and format characters inside words", () => {
  assert.equal(toProper("FOO_BAR abc123DEF hyphen\u00adATION zero\u200dWIDTH"),
    "Foo_bar Abc123def Hyphen\u00adation Zero\u200dwidth");
});

test("proper: falls back without Intl.Segmenter", async () => {
  const original = Intl.Segmenter;
  try {
    Intl.Segmenter = undefined;
    const fallback = await import("../site/convert.js?without-segmenter");
    assert.equal(fallback.toProper("DON'T STOP foo_bar 👋"), "Don't Stop Foo_Bar 👋");
    assert.equal(fallback.toProper(""), "");
    assert.equal(fallback.toProper("élÈVE"), "Élève");
  } finally {
    Intl.Segmenter = original;
  }
});

test("alternating: single word", () => {
  assert.equal(altLower("testing"), "tEsTiNg");
  assert.equal(altUpper("testing"), "TeStInG");
});

test("alternating: continues across words", () => {
  assert.equal(altLower("hello world"), "hElLo WoRlD");
  assert.equal(altUpper("hello world"), "HeLlO wOrLd");
});

test("alternating: ignores input casing", () => {
  assert.equal(altLower("TESTING"), "tEsTiNg");
  assert.equal(altUpper("tEsTiNg"), "TeStInG");
});

test("alternating: punctuation, digits and newlines don't advance the pattern", () => {
  assert.equal(altLower("a1b, c!\nd"), "a1B, c!\nD");
  assert.equal(altLower("don't stop"), "dOn'T sToP");
});

test("alternating: emoji are untouched and don't advance the pattern", () => {
  assert.equal(altLower("ab👨‍👩‍👧cd"), "aB👨‍👩‍👧cD");
});

test("alternating: caseless scripts don't advance the pattern", () => {
  assert.equal(altLower("ab漢字cd"), "aB漢字cD");
});

/** Deterministic stand-in for Math.random that cycles through `values`. */
const sequence = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test("random: each cased letter follows the random source", () => {
  assert.equal(toRandom("abcd", sequence(0.1, 0.9, 0.49, 0.5)), "AbCd");
  assert.equal(toRandom("ABCD", () => 0.99), "abcd");
  assert.equal(toRandom("abcd", () => 0), "ABCD");
});

test("random: non-cased characters are untouched and don't consume randomness", () => {
  let calls = 0;
  const counting = () => (calls++, 0);
  assert.equal(toRandom("a1 b!👨‍👩‍👧漢é\n", counting), "A1 B!👨‍👩‍👧漢É\n");
  assert.equal(calls, 3);
});

test("random: defaults to Math.random and preserves letters", () => {
  const input = "the quick brown fox jumps over the lazy dog";
  const out = toRandom(input);
  assert.equal(out.toLowerCase(), input);
  const outputs = new Set(Array.from({ length: 20 }, () => toRandom(input)));
  assert.ok(outputs.size > 1);
});

test("accented and non-Latin letters", () => {
  assert.equal(toUpper("crème brûlée"), "CRÈME BRÛLÉE");
  assert.equal(altLower("éàü"), "éÀü");
  assert.equal(altLower("привет"), "пРиВеТ");
  assert.equal(altUpper("αβγ"), "ΑβΓ");
});

test("combining marks stay attached and don't advance the pattern", () => {
  // "e" + U+0301 COMBINING ACUTE ACCENT
  assert.equal(altLower("éa"), "éA");
});

test("German sharp s uppercases to SS", () => {
  assert.equal(toUpper("straße"), "STRASSE");
  assert.equal(toLower("STRASSE"), "strasse");
});

test("locale-independent (no Turkish dotless i surprises)", () => {
  assert.equal(toUpper("istanbul"), "ISTANBUL");
  assert.equal(toLower("I"), "i");
});

test("empty and whitespace-only input", () => {
  for (const fn of [toUpper, toLower, toProper, altLower, altUpper, toRandom]) {
    assert.equal(fn(""), "");
    assert.equal(fn("  \n\t"), "  \n\t");
  }
});

test("countChars counts graphemes", () => {
  assert.equal(countChars(""), 0);
  assert.equal(countChars("abc"), 3);
  assert.equal(countChars("👨‍👩‍👧"), 1);
  assert.equal(countChars("é"), 1);
});

test("countWords splits on any whitespace", () => {
  assert.equal(countWords(""), 0);
  assert.equal(countWords("   "), 0);
  assert.equal(countWords("one"), 1);
  assert.equal(countWords("  one two\nthree\tfour  "), 4);
});
