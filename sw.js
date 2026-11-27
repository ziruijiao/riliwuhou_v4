/* 离线优先：只缓存本站正常响应，错误响应和第三方接口绝不缓存。 */
const VERSION = 'calendar-afternoon-v4.1-plus.1';
const PREFIX = 'calendar-afternoon-v4.';
const CORE = ['./', './index.html', './styles.css', './app.js',
  './js/ai-engine.js', './js/math-engine.js', './js/knowledge-base.js',
  './js/sensitive-filter.js', './js/security.js', './jzw-crypto.js', './assets/logo.png', './manifest.webmanifest',
  './friends.html', './friends.js', './friends.css', './dashi.jpg'];
const LEXICON_PATH = new URL('./Sensitive-lexicon-main/', self.registration.scope).pathname;
const scopeURL = new URL(self.registration.scope);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== VERSION).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scopeURL.origin || !url.pathname.startsWith(scopeURL.pathname)) return;
  // 不缓存带查询串的请求，避免意外写入包含令牌的 URL。
  if (url.search) return;
  const cacheable = url.pathname.startsWith(LEXICON_PATH) || CORE.some(path =>
    url.pathname === new URL(path, scopeURL).pathname);
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok && cacheable) {
        const copy = response.clone();
        event.waitUntil(caches.open(VERSION).then(cache => cache.put(request, copy)));
      }
      return response;
    }).catch(async () => (await caches.match(request)) || caches.match(new URL('./index.html', scopeURL).href)));
    return;
  }
  if (!cacheable) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(VERSION).then(cache => cache.put(request, copy)));
    }
    return response;
  })));
});
