// Gus的书桌: the page laid flat against the screen. No book, no table, no lamp: the paper fills the window and the
// page stands upright in it, two side by side where the window is wide. The book underneath stays open at the same
// place, so leaving this view finds it there. Part of a modified Folio, GPL-3.0.
import { ICON } from './icons.js';
import { renderPageToCanvas } from './pdfdoc.js';
import * as store from './store.js';

const KEY = 'gusdesk.flat';
const PAPER = '#eadfc8';
const INK = '#2b2620';
const css = `
#flat{position:fixed;inset:0;z-index:25;background:${PAPER};display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .28s ease;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#flat.on{opacity:1}
#flat.still{cursor:none}
#flat .sp{position:absolute;inset:0;background:var(--lamp),var(--fall),var(--grain) 0 0/160px 160px,var(--cloud) center/100% 100% no-repeat,${PAPER};display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .16s ease}
#flat .sp.on{opacity:1}
#flat .pg{position:relative;flex:none;overflow:visible}
#flat canvas{width:100%;height:100%;display:block;mix-blend-mode:multiply}
#flat .rb{position:absolute;left:16px;top:16px;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:${INK};background:rgba(43,38,32,.07);opacity:0;transition:opacity .3s ease;z-index:2;border:0;padding:0}
#flat #flat-type{left:auto;right:16px}
#flat:not(.still) .rb{opacity:1}
#flat.still .rb{pointer-events:none}
#flat .rb svg{width:24px;height:24px}
#flat{--lamp:radial-gradient(130% 80% at 28% 12%,rgba(255,247,226,.5),rgba(255,247,226,0) 62%);--fall:linear-gradient(168deg,rgba(96,66,24,0) 45%,rgba(96,66,24,.1))}
`;

/** The paper's grain (small, laid side by side) and its cloudiness (a few soft patches over the whole sheet). */
function paper() {
  const made = (n, fn) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d');
    const d = x.createImageData(n, n);
    let seed = n * 7919 + 13;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < n * n; i++) fn(d.data, i * 4, rnd);
    x.putImageData(d, 0, 0);
    return `url(${c.toDataURL()})`;
  };
  // (fibres: most of the sheet untouched, here and there a little darker or lighter)
  const grain = made(320, (d, k, rnd) => {
    const v = rnd() + rnd() + rnd() - 1.5; // (bell-shaped)
    const dark = v < 0;
    d[k] = dark ? 92 : 255; d[k + 1] = dark ? 66 : 250; d[k + 2] = dark ? 30 : 236;
    d[k + 3] = Math.min(255, Math.abs(v) * (dark ? 30 : 26));
  });
  const cloud = made(14, (d, k, rnd) => {
    d[k] = 104; d[k + 1] = 78; d[k + 2] = 40;
    d[k + 3] = rnd() * 8;
  });
  return { grain, cloud };
}

export function mount(app) {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ib r';
  btn.id = 'flat-btn';
  btn.innerHTML = ICON.broad;
  btn.setAttribute('aria-label', '平铺');
  const before = document.getElementById('type-btn');
  before.parentNode.insertBefore(btn, before);

  const r = () => app.reader;
  let el = null; // the view, while it is there
  let at = 0; // the page it shows (the left one of two)
  let two = false;
  let box = { w: 0, h: 0 };
  let turn = 0;
  let rest = 0;
  let seen = null; // the document it was last shown for
  let pulp = null;
  let lay = 0;
  // On a phone a page set for a book is close print. Once per book, when all of it is here, it is set anew with larger
  // letters and more room between the lines (what the 排版 panel does); whoever has chosen for themself is left alone.
  const SET = 'gusdesk.flat.set';
  let setting = false;
  const roomy = async () => {
    if (setting || !el || two || innerWidth > 600 || typeof app.resetText !== 'function') return;
    const m = r().meta;
    const c = (m && m.text && m.text.choice) || null;
    if (!c || c.size != null || c.lead != null) return;
    let done = {};
    try { done = JSON.parse(localStorage.getItem(SET) || '{}') || {}; } catch {}
    if (done[m.id]) return;
    setting = true;
    try {
      const has = await store.getMade(m.id);
      if (!el || !has || !has.src || !has.map || !has.blob || has.blob.size < 1000) return;
      done[m.id] = 1;
      try { localStorage.setItem(SET, JSON.stringify(done)); } catch {}
      clearTimeout(lay);
      keep();
      await app.resetText(m.id, { ...c, style: m.text.style, size: 6, lead: 2 });
    } catch (e) {
      console.warn('flat', e);
    } finally {
      setting = false;
    }
  };
  const kept = new Map(); // page → canvas, as large as it is shown now
  // One page on a narrow screen: the white around its text is left off, and the text goes from edge to edge, as in a
  // reader on a phone. `wide`: how much of the page's width its text takes (found on the pages as they come).
  let wide = 0.74;
  const mid = [0.5, 0.5]; // where the text stands on even and on odd pages
  const EDGE = 0.86; // the text takes this much of the screen's width

  const first = () => {
    for (let s = 0; s < 4; s++) {
      const p = r().spreadPages(s);
      if (p.left || p.right) return p.left || p.right;
    }
    return 1;
  };
  const last = () => r().d.pages;
  /** The pages that stand there with page n: the two of its spread, or itself. */
  const shown = (n) => {
    if (!two) return [n];
    const p = r().spreadPages(r().spreadWith(n));
    return [p.left, p.right];
  };
  const measure = () => {
    const { Wp, Hp } = r().d;
    const a = Wp / Hp;
    const W = innerWidth, H = innerHeight;
    two = W >= 2 * H * a * 0.9;
    const h = Math.min(H, (two ? W / 2 : W) / a);
    const z = two ? 1 : Math.max(1, Math.min(EDGE / wide, H / h)); // (never taller than the screen)
    box = { w: Math.round(h * a * z), h: Math.round(h * z), z };
    kept.clear();
  };
  /** From where to where across the page its text goes (0…1), or null on an empty page. */
  const inkOf = (c) => {
    try {
      const w = 160, h = Math.max(1, Math.round((160 * c.height) / c.width));
      const t = document.createElement('canvas');
      t.width = w;
      t.height = h;
      const x = t.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      x.drawImage(c, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      let l = w, r = -1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = (j * w + i) * 4;
        if (d[k] + d[k + 1] + d[k + 2] < 690) {
          if (i < l) l = i;
          if (i > r) r = i;
        }
      }
      return r < 0 ? null : { l: l / w, r: (r + 1) / w };
    } catch { return null; }
  };
  const paint = (n) => {
    if (!kept.has(n)) {
      const k = Math.min(3, Math.max(1, devicePixelRatio || 1), 4096 / box.h);
      // (the page as pdf.js paints it is white: laid on the paper, only its ink stays, see the css)
      const onPaper = (c) => {
        if (!c) return null;
        const ink = inkOf(c);
        c.ink = ink;
        return c;
      };
      kept.set(n, renderPageToCanvas(r().doc, n, box.w * k, box.h * k).then(onPaper).catch(() => (kept.delete(n), null)));
      if (kept.size > 10) kept.delete(kept.keys().next().value);
    }
    return kept.get(n);
  };
  const show = async (n) => {
    n = Math.min(last(), Math.max(first(), n));
    const mine = ++turn;
    at = n;
    const pages = shown(n);
    at = pages[0] || pages[1] || n;
    const done = await Promise.all(pages.map((p) => (p ? paint(p) : null)));
    if (mine !== turn || !el) return;
    let move = 0;
    if (!two && box.z > 1) {
      const ink = done[0] && done[0].ink;
      const full = ink && ink.r - ink.l > wide * 0.8; // (a page of text, not a title standing alone)
      if (ink && ink.r - ink.l > wide + 0.012) {
        wide = Math.min(1, ink.r - ink.l + 0.004);
        measure();
        return show(n);
      }
      if (full) mid[at % 2] = (ink.l + ink.r) / 2;
      move = (0.5 - mid[at % 2]) * box.w;
    }
    const sp = document.createElement('div');
    sp.className = 'sp';
    for (const c of done) {
      const pg = document.createElement('div');
      pg.className = 'pg';
      pg.style.cssText = `width:${box.w}px;height:${box.h}px` + (move ? `;left:${move.toFixed(1)}px` : '');
      if (c) pg.append(c);
      sp.append(pg);
    }
    const old = el.querySelectorAll('.sp');
    el.append(sp);
    sp.offsetWidth;
    sp.classList.add('on');
    for (const o of old) {
      o.classList.remove('on');
      setTimeout(() => o.remove(), 200);
    }
    clearTimeout(lay);
    lay = setTimeout(() => el && keep(), 600); // (the book underneath follows)
    // (the ones to come, while this one is read)
    const next = pages[pages.length - 1] || at;
    for (const p of shown(Math.min(last(), next + 1))) if (p) paint(p);
  };
  const step = (d) => {
    const pages = shown(at).filter(Boolean);
    const to = d > 0 ? pages[pages.length - 1] + 1 : pages[0] - 1;
    if (to < first() || to > last()) return;
    show(to);
  };
  const stir = () => {
    if (!el) return;
    el.classList.remove('still');
    clearTimeout(rest);
    rest = setTimeout(() => el && el.classList.add('still'), 2200);
  };

  const keys = (e) => {
    if (!el || e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('#panel'))) return;
    const k = e.key;
    const fwd = k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter';
    const back = k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace';
    if (!fwd && !back && k !== 'Escape' && k !== 'Home' && k !== 'End') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (k === 'Escape') leave();
    else if (k === 'Home') show(first());
    else if (k === 'End') show(last());
    else step(fwd ? 1 : -1);
  };
  let rolled = 0;
  const wheel = (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 4 || performance.now() - rolled < 260) return;
    rolled = performance.now();
    step(d > 0 ? 1 : -1);
  };
  let down = null;
  const press = (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), hid: el.classList.contains('still') };
    stir();
  };
  const lift = (e) => {
    if (!down || e.target.closest('.rb')) return (down = null);
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    const { hid } = down;
    down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return step(dx < 0 ? 1 : -1);
    if (Math.hypot(dx, dy) > 12) return;
    const u = e.clientX / innerWidth;
    if (u > 0.62) step(1);
    else if (u < 0.38) step(-1);
    else if (!hid) el.classList.add('still');
  };
  const again = () => {
    if (!el) return;
    measure();
    show(at);
  };
  const keep = () => {
    // (the book goes to this page, and the place is written down at once: it may be the last thing that happens here)
    try {
      const s = r().spreadWith(at);
      r().meta.spread = s;
      store.putBook(r().meta).catch(() => {});
      if (s !== r().s) r().goToSpread(s, r().sideWith(at));
    } catch (e) { console.warn('flat', e); }
  };

  async function enter() {
    if (el || !r().isOpen) return;
    for (let i = 0; !r().doc && i < 100; i++) await new Promise((f) => setTimeout(f, 200));
    if (el || !r().isOpen || !r().doc) return;
    try { localStorage.setItem(KEY, '1'); } catch {}
    seen = r().doc;
    wide = 0.74;
    mid[0] = mid[1] = 0.5;
    el = document.createElement('div');
    el.id = 'flat';
    el.innerHTML = `<button type="button" class="rb" id="flat-out" aria-label="回到书">${ICON.left}</button><button type="button" class="rb" id="flat-type" aria-label="排版">${ICON.type}</button>`;
    pulp ||= paper();
    el.style.setProperty('--grain', pulp.grain);
    el.style.setProperty('--cloud', pulp.cloud);
    document.body.append(el);
    measure();
    // (where it lies; while it is still opening or on its way: where it is going)
    const lies = r().phase === 'reading' && !(r().flights || []).length;
    const p = r().spreadPages(lies ? r().s : r().meta.spread ?? r().sTarget ?? r().s);
    await show((r().side ? p.right || p.left : p.left || p.right) || first());
    el.classList.add('on');
    stir();
    el.querySelector('#flat-out').addEventListener('click', () => leave());
    el.querySelector('#flat-type').addEventListener('click', () => before.click());
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', lift);
    el.addEventListener('pointermove', stir);
    el.addEventListener('wheel', wheel, { passive: false });
    addEventListener('keydown', keys, true);
    addEventListener('resize', again);
    addEventListener('pagehide', keep);
  }
  function leave(stay = false, anew = false) {
    if (!el) return;
    if (!stay) try { localStorage.removeItem(KEY); } catch {}
    if (!anew) keep(); // (set anew: its pages are other pages now, and the book knows its place itself)
    removeEventListener('keydown', keys, true);
    removeEventListener('resize', again);
    removeEventListener('pagehide', keep);
    clearTimeout(rest);
    clearTimeout(lay);
    const gone = el;
    el = null;
    turn++;
    kept.clear();
    gone.classList.remove('on');
    setTimeout(() => gone.remove(), 300);
  }
  btn.addEventListener('click', enter);

  // Whoever read this way last time reads this way again; and it goes when the book is closed or set anew.
  let beat = 0;
  setInterval(() => {
    if (++beat % 8 === 0) roomy();
    const open = r().isOpen && r().phase !== 'closing';
    if (el && (!open || r().doc !== seen)) return open && r().doc ? (leave(true, true), (seen = null)) : leave(true);
    if (!open) return (seen = null);
    if (el || !r().doc || seen === r().doc) return;
    seen = r().doc;
    let want = false;
    try { want = localStorage.getItem(KEY) === '1'; } catch {}
    if (want) enter();
  }, 300);
}
