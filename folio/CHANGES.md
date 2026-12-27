# Changes from the original

This folder is a modified copy of Folio (https://github.com/proclus381/folio, commit 2b6d15f), used under the GNU GPL v3; see LICENSE and COPYRIGHT.
Modified for Gus的书桌 in December 2026:

- `js/desk.js`, `js/zh.js`, `css/desk.css` are new: they open one book by its address, lead back to the first page, and put the interface into Chinese.
- `js/main.js`, `js/reader.js`, `index.html`: load the above; no service worker or manifest.
- `js/lighting.js`, `js/ui-room.js`, `js/ui-pictures.js`: only fire, sun and rain are offered; the fire is lit from the start.
- `js/painter.js`, `js/painter-worker.js`: pdf.js runs in the painter's own worker, with a fallback to the main thread.
- `js/type/*`: a chapter of 450 characters is long enough for a page of its own in Chinese; Chinese quotation marks, ellipses and dashes are set in the Chinese face; a few more characters were added to `assets/type`.
- `js/titles.js`, `js/textures.js`, `assets/gus-song.woff2`: titles in Noto Serif SC (SIL Open Font License 1.1).
- `books/` holds the site's own books; Folio's catalogue is left out.
