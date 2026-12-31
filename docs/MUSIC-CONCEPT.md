# Music concept page (/music-concept)

30 December 2026. A bar or hotel manager answers four short steps and gets a one-page music concept for the week, on screen and as a PDF, and can send it to us as an enquiry. Public and open to search engines. Linked from the home page, `/venues`, `/venues/residencies` and the footer.

Before that release the page was private and opened only with a code. `/music-concept/<anything>` now leads to `/music-concept`; browsers keep the part after `#`, so an old link still opens its concept. The setting `MUSIC_CONCEPT_CODE` is no longer read and can be deleted.

## How it works

- `lib/agency/concept/engine.js`, `compose.js` and `data/` are exact copies of the tool folder `music-concept-tool` on the Mac. Change them there, run the tests there, then copy with `python3 tools/copy_to_website.py <checkout>` (`--check` compares).
- The sentence about the guests only appears when the plan keeps it (`promises` in `data/rules.js`). For Thai guests every evening with a DJ gets a Thai song from `thaiSongs`. In every part, two of the three songs come from the main sound.
- `lib/agency/concept/index.ts` gives them types, reads the address and matches the artists.
- `components/music-concept.tsx` shows the questions, the concept and the printed page.
- Only artists who are on the website now are suggested, with their current name, genres and photo. An artist missing in `data/artists.js` is not suggested yet.
- The answers stay in the browser until the visitor sends the concept. They are in the address after `#`, which is not sent to the server.
- `components/concept-enquiry.tsx` sends the concept to `/api/agency/inquiries` with the source `music-concept`, like the site's enquiry form. `lib/agency/concept/enquiry.ts` fills in the usual fields and adds `conceptSummary` (text) and `conceptLink` (opens the same concept). The server accepts only a link to our own page.
- The PDF comes from the browser's print function. A hidden copy of the page is measured first, so every concept fits one A4 page.
- Safari on an iPhone prints the page address at the bottom of the PDF.

## Still open

- Thai text, read by a Thai reader. Until then the questions and the concept are English on both language versions; only the links to the page are in Thai.

## Tests

`tests/music-concept.test.tsx`. The music rules have their own tests in the tool folder.
