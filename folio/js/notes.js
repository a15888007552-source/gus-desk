// Gus的书桌: notes typed on a keyboard, to words that were picked up or to a page. Part of a modified Folio, GPL-3.0.
// They are kept apart from the book (localStorage), so that nothing done to its file touches them:
//   { id, page, q (the words, if any), a (the letter they begin with on the page), w ([block, letter]: textbook.js, Places), n (the note), t }
import { clamp } from './anim.js';
import { boxes } from './text.js';
import * as store from './store.js';
import { $ } from './ui-common.js';

const KEY = (book) => 'gusdesk.typed.' + book;
export function notesOf(book) {
  try {
    return JSON.parse(localStorage.getItem(KEY(book)) || '[]');
  } catch {
    return [];
  }
}
function keep(book, list) {
  if (list.length) localStorage.setItem(KEY(book), JSON.stringify(list));
  else localStorage.removeItem(KEY(book));
}

// ------------------------------------------------------------------ where its words are
const bare = (s) => s.replace(/[\s\u00ad\u2060]/g, '');
/** The words of a note on the page as it is now: [a, b], the nearest to where they were; or null. */
export function wordsAt(t, note) {
  if (!note.q || !t) return null;
  const at = [];
  let s = '';
  for (let i = 0; i < t.str.length; i++) if (!/[\s\u00ad\u2060]/.test(t.str[i])) (s += t.str[i]), at.push(i);
  // (set anew, they may run over to the next page: as many as are still here)
  for (let q = bare(note.q); q.length; q = q.length > 12 ? q.slice(0, q.length >> 1) : '') {
    let best = -1;
    for (let i = s.indexOf(q); i >= 0; i = s.indexOf(q, i + 1)) if (best < 0 || Math.abs(at[i] - note.a) < Math.abs(at[best] - note.a)) best = i;
    if (best >= 0) return [at[best], at[best + q.length - 1] + 1];
  }
  return null;
}
const whole = (t, x) => bare(t.str).includes(bare(x.q));
/** Their boxes on page n, for the line under them (words.js: markFinds). */
export function linesOn(reader, n, then) {
  const all = notesOf(reader.meta.id);
  const mine = all.filter((x) => x.q && (x.page === n || (x.near && Math.abs(n - x.page) <= 2)));
  if (!mine.length) return [];
  const t = reader.text.words(n, then);
  if (!t) return [];
  const found = mine.filter((x) => x.near && whole(t, x));
  if (found.length) {
    for (const x of found) (x.page = n), delete x.near;
    keep(reader.meta.id, all);
  }
  return mine.filter((x) => x.page === n).flatMap((x) => {
    const r = wordsAt(t, x);
    return r ? boxes(t, r[0], r[1]).map((b) => ({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, down: !!b.line.down, note: x.id })) : [];
  });
}
/** The note whose words were touched. */
export function noteUnder(reader, hit) {
  if (!hit || !reader.text) return null;
  const b = linesOn(reader, hit.page).find((x) => hit.u >= x.x0 && hit.u <= x.x1 && hit.v >= x.y0 - 0.004 && hit.v <= x.y1 + 0.006);
  return b ? b.note : null;
}

/** The site has set the book anew (desk.js): to(page) is where a page begins now; its words may be on the next one (linesOn). */
export function movedNotes(book, to) {
  const list = notesOf(book);
  for (const x of list) {
    x.page = to(x.page);
    delete x.w;
    if (x.q) x.near = 1;
  }
  keep(book, list);
}

/** The book is set anew (textbook.js): each goes to the page its words are on now. */
export function carryNotes(meta, was, now, pages) {
  const list = notesOf(meta.id);
  for (const x of list) x.page = clamp(now.page(x.w || was.at(x.page)), 1, pages);
  keep(meta.id, list);
}

// ------------------------------------------------------------------ the card it is written on
let app = null;
let open = null; // { book, id, page, q, a, w, box }
const pop = () => $('note-pop');
const field = () => $('note-text');

export function initNotes(a) {
  app = a;
  $('note-btn').addEventListener('click', () => (pop().hidden ? writeNote() : app.ui.closePopovers()));
  field().addEventListener('input', () => {
    save();
    grow();
  });
  field().addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.isComposing) return; // (Chinese on its way in: the key is the input method's)
    if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
      field().blur();
      app.ui.closePopovers();
    }
  });
  $('note-done').addEventListener('click', () => app.ui.closePopovers());
  $('note-gone').addEventListener('click', () => {
    field().value = '';
    save();
    app.ui.closePopovers();
  });
  window.addEventListener('resize', () => !pop().hidden && place());
}

/** On the words picked up, or on the page that lies open. */
export async function writeNote() {
  const r = app.reader;
  if (!r.isOpen || r.phase !== 'reading') return;
  const P = r.picked;
  const book = r.meta.id;
  if (!P) {
    // (leaves still on their way: the page they come to)
    const page = r.pageHere(r.fan ? r.fan.s1 : r.ahead);
    const old = notesOf(book).find((x) => x.page === page && !x.q);
    return show(old || { page, q: '' }, null);
  }
  const q = r.pickedText();
  const old = notesOf(book).find((x) => x.page === P.page && x.q === q && Math.abs(x.a - P.a) < 4);
  const note = old || { page: P.page, q, a: P.a, y: P.wash[0].y1 };
  const box = r.pickedBox();
  r.dropPicked();
  show(note, box);
  if (!note.w) {
    // (where they stand in the text itself, for when it is set in another way)
    const w = await wordOf(book, r.meta, note);
    note.w = w;
    if (open && open.book === book && open.page === note.page && open.q === note.q) {
      open.w = w;
      if (open.id) save();
    }
  }
}
async function wordOf(book, meta, note) {
  const { map } = (await store.getMade(book).catch(() => null)) || {};
  const l = map && map.lines[note.page - 1];
  if (!l) return undefined;
  let best = null;
  for (let i = 0; i + 4 < l.length; i += 5) {
    const d = Math.abs(l[i + 4] / meta.pageH - note.y);
    if (!best || d < best.d) best = { d, w: [l[i], l[i + 1]] };
  }
  return best ? best.w : undefined;
}

export function showNote(id) {
  const r = app.reader;
  const note = notesOf(r.meta.id).find((x) => x.id === id);
  if (!note) return;
  const t = note.q && r.text.words(note.page);
  const at = t && wordsAt(t, note);
  show(note, at ? boxOf(r, note.page, boxes(t, at[0], at[1])) : null);
}
/** … from the list: its page first. */
export async function goToNote(id) {
  const r = app.reader;
  const note = notesOf(r.meta.id).find((x) => x.id === id);
  if (!note) return;
  r.goToPage(note.page);
  const t = performance.now();
  const here = () => Object.values(r.spreadPages()).includes(note.page);
  do await new Promise((ok) => setTimeout(ok, 120));
  while (r.isOpen && (r.flights.length || r.fan || !here()) && performance.now() - t < 12000);
  if (r.isOpen) showNote(id);
}

function boxOf(r, page, wash) {
  const o = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
  for (const w of wash)
    for (const [u, v] of [[w.x0, w.y0], [w.x1, w.y1]]) {
      const p = r.pagePx(page, u, v);
      if (!p) return null;
      Object.assign(o, { l: Math.min(o.l, p[0]), r: Math.max(o.r, p[0]), t: Math.min(o.t, p[1]), b: Math.max(o.b, p[1]) });
    }
  return o;
}

function show(note, box) {
  const { ui } = app;
  open = { ...note, book: app.reader.meta.id, box };
  ui.pop('note-pop', true);
  ui.pokeChrome(3000);
  $('note-words').textContent = note.q || '';
  $('note-words').hidden = !note.q;
  field().value = note.n || '';
  $('note-gone').hidden = !note.id;
  grow();
  field().focus({ preventScroll: true });
}
function grow() {
  const f = field();
  f.style.height = 'auto';
  f.style.height = `${Math.min(f.scrollHeight, Math.max(120, window.innerHeight * 0.36))}px`;
  place();
}
/** Under its words, or over them; by its button if it has none, or on a small screen (the keyboard takes the lower half). */
function place() {
  const el = pop();
  if (!open || el.hidden) return;
  if (!open.box || window.innerWidth < 700) return app.ui.placePop();
  const { box: b } = open;
  const [w, h, W, H] = [el.offsetWidth, el.offsetHeight, window.innerWidth, window.innerHeight];
  const under = b.b + 14;
  el.style.bottom = 'auto';
  el.style.left = `${Math.round(clamp((b.l + b.r) / 2 - w / 2, 10, W - w - 10))}px`;
  el.style.top = `${Math.round(under + h < H - 10 ? under : clamp(b.t - h - 14, 10, H - h - 10))}px`;
}

/** Every letter is kept as it is typed; an empty note is none. */
function save() {
  if (!open) return;
  const { book, box, ...note } = open;
  const n = field().value;
  const list = notesOf(book);
  const i = list.findIndex((x) => x.id === note.id);
  if (!n.trim()) {
    if (i >= 0) list.splice(i, 1);
    open.id = undefined;
  } else {
    open.id = note.id ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const x = { ...note, n, t: Date.now() };
    if (i >= 0) list[i] = x;
    else list.push(x);
  }
  try {
    keep(book, list);
  } catch {
    app.ui.toast('没有地方存了', 4000);
  }
  $('note-gone').hidden = !open.id;
  const r = app.reader;
  if (r.isOpen && r.meta.id === book) {
    r.markFinds();
    syncNotes();
  }
}

/** The button says whether the open pages have any. */
export function syncNotes() {
  const r = app && app.reader;
  if (!r || !r.isOpen || !r.d) return;
  const here = Object.values(r.spreadPages());
  $('note-btn').classList.toggle('noted', notesOf(r.meta.id).some((x) => here.includes(x.page)));
}
