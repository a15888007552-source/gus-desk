// Gus的书桌: the pages between the circle of titles and Folio's own shelf and reader.
// The address says which book (?b=nahan): it stands alone on the shelf; a tap opens it. Part of a modified Folio, GPL-3.0.
import * as store from './store.js';
import { importFiles } from './library.js';
import { movedNotes } from './notes.js';
import '../../js/rev.js';

const BOOK = (new URLSearchParams(location.search).get('b') || '').replace(/[^a-z0-9]/g, '');
const ID = 'gus-' + BOOK;
const EDITION = 5 + (globalThis.BOOKREV?.[BOOK] || 0) / 100; // higher: the books that came with the site are fetched anew (marks and places stay)
const at = (f) => new URL('../books/' + f, import.meta.url);
let mood = 'ai';

export const goHome = () => {
  document.body.classList.remove('lit');
  setTimeout(() => (location.href = new URL('../../#/m/' + mood, import.meta.url)), 260);
};

const get = async (f, as) => {
  const r = await fetch(at(f) + '?' + EDITION);
  if (!r.ok) throw new Error(f + ' ' + r.status);
  return r[as]();
};

/** Its text was set anew on the site: place, ribbons and typed notes go to the pages their words are on now. */
async function moveOn(old, m) {
  if (!old.pages || old.pages === m.pages) return;
  const W = await get(BOOK + '.was.json', 'json').catch(() => []);
  const T = (Array.isArray(W) ? W : W[old.pages]) || []; // (one table, or one for each earlier edition by its number of pages)
  const to = (p) => Math.min(m.pages, Math.max(1, (T.length === old.pages && T[p - 1]) || Math.round((p / old.pages) * m.pages)));
  const leaf = (s) => Math.floor(to(Math.max(1, 2 * s)) / 2);
  if (m.spread) m.spread = leaf(m.spread);
  if (m.bookmarks) m.bookmarks = [...new Set(m.bookmarks.map(leaf))].sort((a, b) => a - b);
  if (m.flagNames) m.flagNames = Object.fromEntries(Object.entries(m.flagNames).map(([s, n]) => [leaf(+s), n]));
  movedNotes(ID, to);
}
/** What was drawn by hand lies on the page as it was: that book is left as it is. */
const drawnIn = async () => [...(await store.getMarks(ID)).values()].some((l) => l.length);

/** The one book that was asked for; the first time it is brought from the site. */
export async function library() {
  if (!BOOK) return location.replace(new URL('../../', import.meta.url)), [];
  const old = (await store.listBooks()).find((m) => m.id === ID);
  if (!old || ((old.gus !== EDITION || old.stub) && !old.userFile && !(Math.floor(old.gus) === Math.floor(EDITION) && (await drawnIn())))) {
    try {
      const [{ meta }, cover] = await Promise.all([get(BOOK + '.json', 'json'), get(BOOK + '.jpg', 'blob')]);
      const m = { ...meta, id: ID, gus: EDITION, addedAt: Date.now() };
      delete m.stub;
      if (old) for (const k of ['openedAt', 'spread', 'side', 'bookmarks', 'flagNames']) if (old[k]) m[k] = old[k];
      if (old) await moveOn(old, m);
      await store.addBook(m, new Blob([]), cover);
    } catch (e) {
      if (!old) throw e;
    }
  }
  const all = (await store.listBooks()).filter((m) => m.id === ID);
  if (all[0]) {
    mood = all[0].mood || mood;
    document.title = all[0].title;
    const dl = document.getElementById('dl-title');
    if (dl && !dl.textContent) dl.textContent = all[0].title;
    try { sessionStorage.setItem('gusdesk.title.' + BOOK, all[0].title); } catch {}
    document.body.style.setProperty('--cloth', all[0].look?.cloth || '#7a4a2a');
    if (!all[0].stub && !all[0].userFile) text ||= bring();
  }
  return all;
}

// (JSON made plain objects or arrays of them)
const list = (o) => Float32Array.from(Array.isArray(o) ? o : Object.values(o));
/** Its pages come while it already stands there; what they were made from (to set them anew) last of all. */
let text = null;
async function bring() {
  const has = (await store.getMade(ID)) || {};
  let { blob } = has;
  if (!blob || !blob.size) {
    const tip = document.getElementById('toast');
    const showWait = (msg) => { if (tip) { tip.querySelector('span').textContent = msg; tip.classList.add('show'); } };
    const t0 = setTimeout(() => showWait('正在取书页…'), 350);
    try {
      const r = await fetch(at(BOOK + '.pdf') + '?' + EDITION);
      if (!r.ok) throw new Error(BOOK + '.pdf ' + r.status);
      const tot = +r.headers.get('Content-Length') || 0;
      if (r.body && tot > 1800000) {
        const rd = r.body.getReader(), chunks = []; let got = 0;
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          chunks.push(value); got += value.length;
          showWait(`正在取书页 ${Math.min(99, Math.round((got / tot) * 100))}%`);
        }
        blob = new Blob(chunks, { type: 'application/pdf' });
      } else {
        blob = await r.blob();
      }
    } finally {
      clearTimeout(t0);
      if (tip) tip.classList.remove('show');
    }
    await store.putFile(ID, blob);
  }
  if (!has.src || !has.map?.places?.length) (async () => {
    const [map, epub] = await Promise.all([get(BOOK + '.map.json', 'json'), get(BOOK + '.epub', 'blob')]);
    if (map?.places) await store.putFile(ID, blob, { src: epub, srcName: BOOK + '.epub', map: { places: list(map.places), lines: map.lines.map(list) } });
  })().catch(() => {});
}
/** Its file, once it is here. */
export const fileOf = async (id) => {
  await (text || 0);
  return store.getFile(id);
};

/** A book whose text isn't here yet: yours is put between its boards. */
export function wants(app, meta) {
  if (!meta.stub) return false;
  app.ui.toast(`选《${meta.title}》的文件`);
  document.getElementById('file-input').click();
  return true;
}
export async function take(app, files) {
  const file = [...files].find((f) => /\.(pdf|epub|txt)$/i.test(f.name));
  const was = app.metas[0];
  if (!file || !was) return;
  app.ui.toast('正在装订…', 60000);
  const { added, failed } = await importFiles([file], [], null, { about: { title: was.title, author: was.author, sure: true } });
  if (failed.length || !added[0]) return app.ui.toast('这个文件打不开');
  const tmp = added[0];
  const made = await store.getMade(tmp.id);
  const cover = await store.getCover(ID);
  const { stub, gus, ...keep } = was;
  await store.addBook({ ...tmp, id: ID, title: was.title, author: was.author, look: was.look, mood: was.mood, coverV: was.coverV, cut: 1, userFile: true }, made.blob, cover, made.src ? { src: made.src, srcName: made.srcName, map: made.map } : null);
  await store.deleteBook(tmp.id);
  location.reload();
}

/** Shown once the book stands there in its light, not piece by piece. */
export function rise(app) {
  document.getElementById('home-btn').addEventListener('click', goHome);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !app.reader.isOpen && !document.querySelector('.pop:not([hidden])')) goHome();
  });
  const t = performance.now();
  const look = () => {
    const e = app.shelf.entries[0];
    if ((e && e.coverState === 'ready') || performance.now() - t > 6000) requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('lit')));
    else setTimeout(look, 40);
  };
  look();
}
window.addEventListener('pageshow', (e) => e.persisted && document.body.classList.add('lit'));
