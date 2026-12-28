/* Gus的书桌 — 轻量静态 UI 缓存（颜色、图标、字体、情绪画、版画、圆封面）。
 * HTML / JS / CSS 走网络优先，确保每次更新即时生效；
 * 静态图标/字体/情绪图/圆封面走缓存优先并后台静默更新，切界面零延迟。
 */
const CACHE = 'gusdesk-ui-v2';

const IMMUTABLE_RE = /\/(?:icon[^/]*\.(?:svg|png)|poem\/(?:[^/]+\.(?:webp|png)|fang\/.+\.woff2)|fonts\/song\/[^/]+\.woff2|manifest\.webmanifest|mood\/[^/]+\.webp|covers\/(?:[^/]+-r\.webp|[^/]+\.svg)|fonts\/[^/]+\.(?:woff2|css)|folio\/(?:fonts|assets\/ui|assets\/bindings|assets\/book|assets\/gus-song\.woff2|icons)\/.*)$/i;
const SKIP_RE = /\.(?:pdf|epub|map\.json)(?:\?|$)/i;
const POEM_RE = /\/(?:poem\/.+\.(?:js|css|json)|js\/moods\.js|fonts\/fonts\.css|folio\/books\/\w+\.epub)$/;
const CODE_RE = /(?:\.(?:html|js|mjs|css)|preload\.json)(?:\?|$)|\/$/i;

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

  // 诗集：页面先从本机直接打开，后台再取新的；带版次的脚本、分行表、正文存过就不再等网络
  const page = /\/poem\/(?:index\.html)?$/.test(url.pathname);
  if (page || (url.searchParams.has('v') && POEM_RE.test(url.pathname))) {
    const key = page ? new URL('./poem/', self.registration.scope).href : url.href;
    const pull = async (cache) => {
      const res = await fetch(url.href, page ? { cache: 'no-cache' } : {});
      if (res && res.ok) {
        const copy = res.clone();
        if (!page) await cache.delete(key, { ignoreSearch: true });
        await cache.put(key, copy);
      }
      return res;
    };
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(key);
      if (!hit) return pull(cache);
      if (page) event.waitUntil(pull(cache).catch(() => {}));
      return hit;
    })());
    return;
  }
  if (SKIP_RE.test(url.pathname + url.search)) return;

  // 静态 UI 资源（图标、字体、情绪图、圆封面、版画、书台 UI 贴图）：缓存直出 + 后台更新
  if (IMMUTABLE_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        // 字体和诗集贴图不会原地改内容，命中就不再重取，省流量
        if (hit && /\.woff2$|\/poem\//.test(url.pathname)) return hit;
        if (hit) {
          event.waitUntil(
            fetch(req).then((res) => {
              if (res && res.ok) cache.put(req, res.clone());
            }).catch(() => {})
          );
          return hit;
        }
        try {
          const res = await fetch(req);
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        } catch (err) {
          return hit || Response.error();
        }
      })
    );
    return;
  }

  // 页面 / 脚本 / 样式 / 清单：网络优先，弱网或离线兜底缓存
  if (CODE_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return (await cache.match(req)) || Response.error();
        }
      })
    );
  }
});
