# Changes from the original

This folder is a modified copy of Folio (https://github.com/proclus381/folio, commit 2b6d15f), used under the GNU GPL v3; see LICENSE and COPYRIGHT.
Modified for Gus的书桌 in December 2026:

- `js/desk.js`, `js/zh.js`, `css/desk.css` are new: they open one book by its address, lead back to the first page, and put the interface into Chinese.
- `js/main.js`, `js/reader.js`, `index.html`: load the above; no service worker or manifest.
- `js/lighting.js`, `js/ui-room.js`, `js/ui-pictures.js`: only fire, sun and rain are offered; the fire is lit from the start.
- `js/painter.js`, `js/painter-worker.js`: pdf.js runs in the painter's own worker, with a fallback to the main thread.
- `js/type/*`: a chapter of 450 characters is long enough for a page of its own in Chinese; Chinese quotation marks, ellipses and dashes are set in the Chinese face; a few more characters were added to `assets/type`.
- `js/titles.js`, `js/textures.js`, `assets/gus-song.woff2`: titles in Noto Serif SC (SIL Open Font License 1.1).
- `js/notes.js` is new: notes typed to words picked up or to a page, kept in localStorage, marked by a thin line, listed with the marks. `js/ui.js`, `js/ui-book.js`, `js/words.js`, `js/ink.js`, `js/pages.js`, `js/gestures.js`, `js/reader.js`, `js/textbook.js`, `js/icons.js` call it.
- `css/desk.css`, `js/ui-room.js`: the panels take the colour of the page and of the book's cloth.
- `js/desk.js`, `js/ui-room.js`: the plaster wall takes the colour of the book's mood (the first page's twelve), and the room light follows it (fire, sun or rain) until the reader picks a light of their own.
- `js/props.js`: no lamps among the objects beside the books (a hand bell, an inkwell and a stack of books stand where three lamps did; four small lights are taken off).
- `books/` holds the site's own books; Folio's catalogue is left out.
