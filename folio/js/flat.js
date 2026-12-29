// Gus的书桌: the page laid flat against the screen. No book, no table, no lamp: the paper fills the window and the
// page stands upright in it, two side by side where the window is wide. The book underneath stays open at the same
// place, so leaving this view finds it there. Part of a modified Folio, GPL-3.0.
import { ICON } from './icons.js';
import { renderPageToCanvas } from './pdfdoc.js';
import * as store from './store.js';

const KEY = 'gusdesk.flat';
const PAPER = '#efe7d6';
const INK = '#2b2620';
const css = `
#flat{position:fixed;inset:0;z-index:60;background:${PAPER};display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .28s ease;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#flat.on{opacity:1}
#flat.still{cursor:none}
#flat .sp{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .16s ease}
#flat .sp.on{opacity:1}
#flat .pg{position:relative;flex:none}
#flat canvas{width:100%;height:100%;display:block}
#flat-out{position:absolute;left:16px;top:16px;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:${INK};background:rgba(43,38,32,.07);opacity:0;transition:opacity .3s ease;z-index:2}
#flat:not(.still) #flat-out{opacity:1}
#flat-out svg{width:24px;height:24px}
`;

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
  const kept = new Map(); // page → canvas, as large as it is shown now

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
    box = { w: Math.round(h * a), h: Math.round(h) };
    kept.clear();
  };
  const paint = (n) => {
    if (!kept.has(n)) {
      const k = Math.min(3, Math.max(1, devicePixelRatio || 1), 4096 / box.h);
      // (its ink on this paper: the page as pdf.js paints it is white)
      const onPaper = (c) => {
        if (!c) return null;
        const o = document.createElement('canvas');
        o.width = c.width;
        o.height = c.height;
        const x = o.getContext('2d');
        x.fillStyle = PAPER;
        x.fillRect(0, 0, o.width, o.height);
        x.globalCompositeOperation = 'multiply';
        x.drawImage(c, 0, 0);
        c.width = c.height = 1;
        return o;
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
    const sp = document.createElement('div');
    sp.className = 'sp';
    for (const c of done) {
      const pg = document.createElement('div');
      pg.className = 'pg';
      pg.style.cssText = `width:${box.w}px;height:${box.h}px`;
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
    if (!el || e.metaKey || e.ctrlKey || e.altKey) return;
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
    if (!down || e.target.closest('#flat-out')) return (down = null);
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
    el = document.createElement('div');
    el.id = 'flat';
    el.innerHTML = `<button type="button" id="flat-out" aria-label="回到书">${ICON.left}</button>`;
    document.body.append(el);
    measure();
    // (where it lies; while it is still opening or on its way: where it is going)
    const lies = r().phase === 'reading' && !(r().flights || []).length;
    const p = r().spreadPages(lies ? r().s : r().meta.spread ?? r().sTarget ?? r().s);
    await show((r().side ? p.right || p.left : p.left || p.right) || first());
    el.classList.add('on');
    stir();
    el.querySelector('#flat-out').addEventListener('click', () => leave());
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', lift);
    el.addEventListener('pointermove', stir);
    el.addEventListener('wheel', wheel, { passive: false });
    addEventListener('keydown', keys, true);
    addEventListener('resize', again);
    addEventListener('pagehide', keep);
  }
  function leave(stay = false) {
    if (!el) return;
    if (!stay) try { localStorage.removeItem(KEY); } catch {}
    keep();
    removeEventListener('keydown', keys, true);
    removeEventListener('resize', again);
    removeEventListener('pagehide', keep);
    clearTimeout(rest);
    const gone = el;
    el = null;
    turn++;
    kept.clear();
    gone.classList.remove('on');
    setTimeout(() => gone.remove(), 300);
  }
  btn.addEventListener('click', enter);

  // Whoever read this way last time reads this way again; and it goes when the book is closed or set anew.
  setInterval(() => {
    const open = r().isOpen && r().phase !== 'closing';
    if (el && (!open || r().doc !== seen)) return open && r().doc ? (leave(true), (seen = null)) : leave(true);
    if (!open) return (seen = null);
    if (el || !r().doc || seen === r().doc) return;
    seen = r().doc;
    let want = false;
    try { want = localStorage.getItem(KEY) === '1'; } catch {}
    if (want) enter();
  }, 300);
}
