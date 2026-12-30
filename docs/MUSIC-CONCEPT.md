# Music concept page (/music-concept/<code>)

28 December 2026. A bar or hotel manager answers four short steps and gets a one-page music concept for the week, on screen and as a PDF. Private: it opens only with the code in `MUSIC_CONCEPT_CODE` (12 to 64 letters, digits or hyphens). Without that setting, or with a wrong code, it answers 404. Nothing on the site links to it, it is not in the sitemap and it asks search engines to stay out.

## How it works

- `lib/agency/concept/engine.js`, `compose.js` and `data/` are exact copies of the tool folder `music-concept-tool` on the Mac. Change them there, run the tests there, then copy with `python3 tools/copy_to_website.py <checkout>` (`--check` compares).
- `lib/agency/concept/index.ts` gives them types, reads the address and matches the artists.
- `components/music-concept.tsx` shows the questions, the concept and the printed page.
- Only artists who are on the website now are suggested, with their current name, genres and photo. An artist missing in `data/artists.js` is not suggested yet.
- The answers stay in the browser. They are in the address after `#`, which is not sent to the server. "Email us this concept" opens the visitor's own mail program.
- The PDF comes from the browser's print function. A hidden copy of the page is measured first, so every concept fits one A4 page.
- Safari on an iPhone prints the page address at the bottom of the PDF. While the page is private, that address contains the code, so do not pass such a PDF on.

## Before it can be public

- The owner's yes.
- An address without a code, search text, and links from the venue pages.
- The website's own enquiry form instead of the mail program, so an enquiry gets a reference and reaches the team.
- Thai text, read by a Thai reader. Until then the questions are English on both language versions.

## Tests

`tests/music-concept.test.tsx`. The music rules have their own tests in the tool folder.
