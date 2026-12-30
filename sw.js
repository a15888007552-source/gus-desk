/* Gus的书桌 — 轻量静态 UI 缓存（颜色、图标、字体、情绪画、版画、圆封面）。
 * HTML / JS / CSS 走网络优先，确保每次更新即时生效；
 * 静态图标/字体/情绪图/圆封面走缓存优先并后台静默更新，切界面零延迟。
 */
const CACHE = 'gusdesk-ui-v2';

const IMMUTABLE_RE = /\/(?:icon[^/]*\.(?:svg|png)|poem\/(?:[^/]+\.(?:webp|png)|fang\/.+\.woff2)|fonts\/song\/[^/]+\.woff2|manifest\.webmanifest|mood\/[^/]+\.webp|covers\/(?:[^/]+-r\.webp|[^/]+\.svg)|fonts\/[^/]+\.(?:woff2|css)|folio\/(?:fonts|assets\/ui|assets\/bindings|assets\/book|assets\/gus-song\.woff2|icons|vendor)\/.*)$/i;
const FOLIO_SWR_RE = /^folio\/(?:(?:index\.html)?|preload\.json|(?:js|css)\/.+\.(?:js|mjs|css))$/;
const SKIP_RE = /\.(?:pdf|epub|map\.json)(?:\?|$)/i;
const POEM_RE = /^(?:poem\/.+\.(?:js|css|json)|js\/[\w-]+\.js|[\w-]+\.css|fonts\/fonts\.css|folio\/books\/\w+\.epub)$/;
const CODE_RE = /(?:\.(?:html|js|mjs|css)|preload\.json)(?:\?|$)|\/$/i;

const HOME = new URL('./', self.registration.scope).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 取一个文件：握手断了、或 8 秒没有回音，就再试两次
async function net(input, init = {}) {
  for (let i = 0; ; i++) {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 8000);
    try {
      return await fetch(input, { ...init, signal: c.signal });
    } catch (e) {
      if (i > 1 || !self.navigator.onLine) throw e;
    } finally {
      clearTimeout(t);
    }
    await sleep(400 * (i + 1));
  }
}
// 存不进去（空间不够等）不影响这次打开
const keep = (event, cache, key, res) => {
  if (res && res.ok) event.waitUntil(cache.put(key, res.clone()).catch(() => {}));
  return res;
};
const others = async (cache, href) => (await cache.keys(href, { ignoreSearch: true })).filter((r) => r.url !== href);

// 读诗页：新页面要用的脚本和样式都取齐了才换上，不会新旧掺着用
async function renew(cache, res) {
  const t = await res.clone().text();
  const uses = [...t.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)].map((m) => new URL(m[1], HOME + 'poem/').href);
  await Promise.all(uses.map(async (u) => {
    if (await cache.match(u)) return;
    const r = await net(u, { cache: 'no-cache' });
    if (!r.ok) throw Error(u);
    await cache.put(u, r);
  }));
  await cache.put(HOME + 'poem/', res);
  for (const u of uses) if (u.startsWith(HOME + 'poem/')) for (const r of await others(cache, u)) await cache.delete(r);
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gusdesk-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const rel = url.href.startsWith(HOME) ? url.pathname.slice(new URL(HOME).pathname.length) : url.pathname;

  // 读诗页：先从本机直接打开，后台再取新的
  if (/^poem\/(?:index\.html)?$/.test(rel)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const fresh = () => net(HOME + 'poem/', { cache: 'no-cache' });
      const hit = await cache.match(HOME + 'poem/');
      if (hit) {
        event.waitUntil(fresh().then((r) => r.ok && renew(cache, r)).catch(() => {}));
        return hit;
      }
      const res = await fresh();
      if (res.ok) event.waitUntil(renew(cache, res.clone()).catch(() => {}));
      return res;
    })());
    return;
  }
  // 带版次的脚本、样式、分行表、诗集正文：存过就不再等网络
  if (url.searchParams.has('v') && POEM_RE.test(rel)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(url.href);
      if (hit) {
        // 首页的脚本样式在后台顺手核对一遍，忘了改版次也只旧一次
        if (/^(?:js\/|[\w-]+\.css$)/.test(rel)) event.waitUntil(net(url.href).then((r) => r.ok && cache.put(url.href, r)).catch(() => {}));
        return hit;
      }
      const res = await net(url.href);
      if (res.ok && (!rel.startsWith('poem/') || rel.endsWith('.json'))) event.waitUntil(others(cache, url.href).then((a) => Promise.all(a.map((r) => cache.delete(r)))).catch(() => {}));
      return keep(event, cache, url.href, res);
    })());
    return;
  }
  if (SKIP_RE.test(url.pathname + url.search)) return;

  // 静态 UI 资源（图标、字体、情绪图、圆封面、版画、书台 UI 贴图、vendor 固定库）：缓存直出 + 后台更新
  if (IMMUTABLE_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        // 字体、诗集贴图和 vendor 大库不会原地改内容，命中就不再重取，省流量
        if (hit && /\.woff2$|\/poem\/|\/folio\/vendor\//.test(url.pathname)) return hit;
        if (hit) {
          event.waitUntil(
            fetch(req).then((res) => {
              if (res && res.ok) return cache.put(req, res);
            }).catch(() => {})
          );
          return hit;
        }
        try {
          return keep(event, cache, req, await net(req));
        } catch (err) {
          return Response.error();
        }
      })
    );
    return;
  }

  // Folio 3D 阅读页自身脚本与样式：缓存优先秒开，后台静默更新，避免弱网重复等待 30+ 秒
  if (FOLIO_SWR_RE.test(rel)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        const go = net(req).then((res) => keep(event, cache, req, res));
        if (hit) {
          event.waitUntil(go.catch(() => {}));
          return hit;
        }
        try {
          return await go;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // 页面 / 脚本 / 样式 / 清单：网络优先，弱网或离线兜底缓存
  if (CODE_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const go = net(req).then((res) => keep(event, cache, req, res));
        // 首页：网慢过 1.5 秒就先开本机存的那份，新的照样存好
        const old = req.mode === 'navigate' && /^(?:index\.html)?$/.test(rel) && await cache.match(req);
        if (old) {
          event.waitUntil(go.catch(() => {}));
          return Promise.race([go.catch(() => old), sleep(1500).then(() => old)]);
        }
        try {
          return await go;
        } catch {
          return (await cache.match(req)) || Response.error();
        }
      })
    );
  }
});
