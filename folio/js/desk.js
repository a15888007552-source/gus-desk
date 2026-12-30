// Gus的书桌: the pages between the circle of titles and Folio's own shelf and reader.
// The address says which book (?b=nahan): it stands alone on the shelf; a tap opens it. Part of a modified Folio, GPL-3.0.
import * as store from './store.js';
import { importFiles } from './library.js';
import { movedNotes } from './notes.js';
import '../../js/rev.js';
import { WALLS } from './palette.js';

const BOOK = (new URLSearchParams(location.search).get('b') || '').replace(/[^a-z0-9]/g, '');
const ID = 'gus-' + BOOK;
const EDITION = 5 + (globalThis.BOOKREV?.[BOOK] || 0) / 100; // higher: the books that came with the site are fetched anew (marks and places stay)
const at = (f) => new URL('../books/' + f, import.meta.url);
let mood = 'ai';
// 每种情绪一间屋：墙刷首页那种情绪的底色，光也跟着换（炉火、晴窗、雨窗）。自己在面板里点过光的人，光照他点的
const ROOMS = {
  ai: ['#E8BDB0', '#6E1A2A', 'fire'], xue: ['#EBD28F', '#7A2350', 'sun'], nu: ['#9A3A28', '#FBE6D2', 'fire'], nian: ['#DC9C6E', '#4A2010', 'fire'],
  hao: ['#BB873A', '#241004', 'sun'], yu: ['#214439', '#F3C9AE', 'fire'], ju: ['#82843F', '#170A1E', 'rain'], jing: ['#BCC9B6', '#26352F', 'sun'],
  you: ['#A9C9D3', '#123A5C', 'sun'], gu: ['#3A586A', '#F0E2BF', 'rain'], chou: ['#53446C', '#F3D3D6', 'rain'], mi: ['#B6B0C8', '#34324F', 'sun'],
};
const wallOf = (k) => { const r = ROOMS[k]; if (r) [WALLS[0].bg, WALLS[0].fg] = r; return r; };
try { wallOf(sessionStorage.getItem('gusdesk.mood.' + BOOK) || JSON.parse(localStorage.getItem('gusdesk:at') || 'null')); } catch {}
function room(app) {
  const r = wallOf(mood);
  if (!r) return;
  try { sessionStorage.setItem('gusdesk.mood.' + BOOK, mood); } catch {}
  if (app.theme === 'light') app.setTheme(null, true);
  let own = false;
  try { own = !!localStorage.getItem('gusdesk.light.own'); } catch {}
  const L = app.lighting;
  if (own || !L || L.store.room === r[2]) return;
  L.setChoice(r[2]);
  L.toggle(r[2], true);
  app.ui.syncLight(L);
}
let size = 0;
let far = 0; // when the reader last asked for a book that isn't all here
// the file as it comes in (pages): pdfdoc.js reads along, so what is being fetched to be kept is also what is read
const flow = { parts: [], got: 0, heard: new Set() };

export const goHome = () => {
  document.body.classList.remove('lit');
  setTimeout(() => (location.href = new URL('../../#/m/' + mood, import.meta.url)), 260);
};

const nap = (n) => new Promise((r) => { setTimeout(r, Math.min(6000, 500 * 2 ** n)); addEventListener('online', r, { once: true }); });
const answer = (r, f) => { if (!r.ok) throw Object.assign(new Error(f + ' ' + r.status), { gone: r.status === 404 }); return r; };
/** Asks again until it is here, `times` at most; what the site doesn't have (404) is not asked for twice. */
const get = async (f, as, times = Infinity) => {
  for (let i = 0; ; i++) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000 * (i + 1));
    try {
      return await answer(await fetch(at(f) + '?' + EDITION, { signal: c.signal }), f)[as]();
    } catch (e) {
      if (e.gone || i + 1 >= times) throw e;
    } finally {
      clearTimeout(t);
    }
    await nap(i);
  }
};
const whole = async (b) => !!b && b.size > 1000 && (await b.slice(-1100).text()).includes('%%EOF');
/** The pages: a broken line is taken up where it broke; what came is kept only when it is all there. */
async function pages() {
  const f = BOOK + '.pdf';
  let tag = '';
  const anew = () => { flow.parts = []; flow.got = 0; };
  for (let i = 0; ; i++) {
    const c = new AbortController(), had = flow.got;
    let t = 0;
    const alive = () => { clearTimeout(t); t = setTimeout(() => c.abort(), 15000); };
    alive();
    try {
      const r = answer(await fetch(at(f) + '?' + EDITION, { signal: c.signal, headers: flow.got ? { Range: `bytes=${flow.got}-`, ...(tag ? { 'If-Range': tag } : {}) } : {} }), f);
      if (r.status !== 206) anew();
      const e = r.headers.get('ETag') || '';
      tag = e.startsWith('W/') ? '' : e;
      for (const rd = r.body.getReader(); ;) {
        const { done, value } = await rd.read();
        if (done) break;
        alive();
        const from = flow.got;
        flow.parts.push(value); flow.got += value.length;
        for (const hear of flow.heard) try { hear(from, value); } catch (x) { console.warn('flow', x); }
      }
      const b = new Blob(flow.parts, { type: 'application/pdf' });
      if (await whole(b)) return b;
      anew();
    } catch (e) {
      if (e.gone) throw e;
      if (/ 416$/.test(e.message)) anew();
      if (flow.got > had) i = -1; // (it moves on: no long waits)
    } finally {
      clearTimeout(t);
    }
    await nap(Math.max(0, i));
  }
}

/** Its text was set anew on the site: place, ribbons and typed notes go to the pages their words are on now. */
async function moveOn(old, m) {
  if (!old.pages || old.pages === m.pages) return;
  const W = await get(BOOK + '.was.json', 'json', 3).catch((e) => { if (e.gone) return []; throw e; }); // (not here for now: the book stays as it is till next time)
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
      const [{ meta }, cover] = await Promise.all([get(BOOK + '.json', 'json', old ? 2 : Infinity), get(BOOK + '.jpg', 'blob', old ? 2 : Infinity)]);
      const m = { ...meta, id: ID, gus: EDITION, addedAt: Date.now() };
      delete m.stub;
      if (old) for (const k of ['openedAt', 'spread', 'side', 'bookmarks', 'flagNames']) if (old[k]) m[k] = old[k];
      if (old) await moveOn(old, m);
      await store.addBook(m, new Blob([]), cover);
    } catch (e) {
      if (!old) { if (e.gone) return goHome(), new Promise(() => {}); throw e; }
    }
  }
  const all = (await store.listBooks()).filter((m) => m.id === ID);
  if (all[0]) {
    mood = all[0].mood || mood;
    size = all[0].size || 0;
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
  const here = await whole(blob);
  const from = (h) => (h.src && h.map?.places?.length ? { src: h.src, srcName: h.srcName, map: h.map } : null);
  let made = from(has);
  if (here && made) return blob;
  // what it was made from: with that its letters can be set larger, also before all its pages are here
  const madeFrom = async () => {
    if (made) return;
    try {
      const [map, epub] = await Promise.all([get(BOOK + '.map.json', 'json', 4), get(BOOK + '.epub', 'blob', 4)]);
      if (!map?.places) return;
      made = { src: epub, srcName: BOOK + '.epub', map: { places: list(map.places), lines: map.lines.map(list) } };
      const now = (await store.getMade(ID)) || {};
      if (!from(now)) await store.putFile(ID, now.blob || new Blob([]), made);
    } catch (e) { console.warn('made from', e); }
  };
  if (here) return await madeFrom(), blob;
  // (the pages come first; that, once the first of them have been read for a moment, or after them)
  let early = null;
  const soon = setInterval(() => { if (far && performance.now() - far > 6000) { clearInterval(soon); early = madeFrom(); } }, 500);
  try { blob = await pages(); } finally { clearInterval(soon); }
  await (early || madeFrom());
  const now = (await store.getMade(ID)) || {};
  if (await whole(now.blob)) return now.blob; // (set anew meanwhile: that one stays)
  try { await store.putFile(ID, blob, from(now) || made); } catch (e) { console.warn('keep', e); } // (no room: read it all the same)
  return blob;
}
/** Its file; or, as long as it isn't all here, where its pieces are to be had. */
export const fileOf = async (id) => {
  const b = await store.getFile(id).catch(() => null);
  if (id !== ID || !text || (await whole(b))) return b || (await (text || 0));
  far = performance.now();
  return { url: at(BOOK + '.pdf') + '?' + EDITION, size, flow };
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
  room(app);
  import('./flat.js?v=3').then((m) => m.mount(app)).catch((e) => console.warn('flat', e));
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
