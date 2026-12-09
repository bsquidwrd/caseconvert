# caseconvert

A small, fast text case converter: **https://bsquidwrd.github.io/caseconvert/**

Paste text, then convert it to:

| Button | `hello world` becomes |
| --- | --- |
| UPPERCASE | `HELLO WORLD` |
| lowercase | `hello world` |
| Proper Case | `Hello World` |
| aLtErNaTe | `hElLo WoRlD` |
| AlTeRnAtE | `HeLlO wOrLd` |
| RaNdOM | e.g. `hELlo WOrlD` (different every click) |

Alternating case counts only letters that have case and continues across words, so spaces, punctuation, digits and emoji don't break the pattern. Random case gives each letter that has case an independent 50% chance of being uppercase, so clicking again produces a new result. Everything else is left untouched. If you select part of the text, only the selection is converted. Ctrl/Cmd+Z undoes a conversion.

Proper Case uses the browser's built-in `Intl.Segmenter` to find words, uppercases the first cased character in each word, and lowercases the rest. Segmentation uses an explicit English locale for consistent behavior across browser language settings; case mappings remain locale-independent. `DON'T STOP` becomes `Don't Stop`, and `mother-in-law` becomes `Mother-In-Law`. Digits and underscores can remain inside words: `abc123DEF foo_BAR` becomes `Abc123def Foo_bar`. Soft hyphens and joiners inside words do not introduce extra capitals. Spacing, line breaks, and emoji are preserved. A selection is treated as standalone text, even when it starts inside a word.

This is basic casing, not editorial title casing or automatic name correction: `NASA iPhone McDonald O'Neill` becomes `Nasa Iphone Mcdonald O'neill`. It uses JavaScript uppercase/lowercase mappings rather than language-specific titlecase rules; for example, an initial `ß` expands to `SS`, and `ﬁsh` becomes `FIsh`. Cased symbols in word-like segments are also capitalized (`ⓑ` becomes `Ⓑ`).

No dependency or polyfill is required. Older browsers without `Intl.Segmenter` use a simpler fallback that recognizes Unicode letters, combining marks, and internal apostrophes. Its boundaries differ: digits, underscores, and invisible format characters separate words, and symbols outside those words remain unchanged.

## Privacy

Everything runs in your browser. The page has no analytics, uses no CDNs or third-party fonts, and saves nothing (reloading the page clears the text). A Content-Security-Policy stops the page from making any network requests at all. Browser spellcheck or extensions that can access the page may still read what you type, and the page can't prevent that.

## Development

The site is plain HTML, CSS and JavaScript in [`site/`](site/), with no build step and no dependencies.

- Run tests (Node 22+): `node --test`
- Preview locally: `python3 -m http.server -d site 8000`, then open http://localhost:8000. A local server is needed because ES modules don't load from `file://`.

## Deployment

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs the tests and publishes `site/` on every push to `main`.

One-time setup: in the repository go to **Settings → Pages**, and under **Build and deployment → Source** choose **GitHub Actions**.

## License

[MIT](LICENSE)
