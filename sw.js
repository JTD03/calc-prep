// Offline support. Online: always load the newest version. Offline or slow: use the saved copy.
const CACHE = 'calcprep-v5';
const CORE = [
 "./",
 "index.html",
 "app.js",
 "problems.js",
 "manifest.webmanifest",
 "vendor/katex/katex.min.js",
 "vendor/katex/katex.min.css",
 "icons/icon-192.png",
 "icons/apple-touch-icon.png",
 "vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
 "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
 "vendor/katex/fonts/KaTeX_Main-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
 "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Script-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
 "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2"
];
const fresh = url => new Request(url, { cache: 'reload' });
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(fresh))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const keep = r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; };
    if (!same) {                       // fonts and other outside files: saved copy first
      const net = fetch(e.request).then(keep);
      if (hit) { net.catch(() => {}); return hit; }
      return net;
    }
    // This app's own files: ask the server, skipping the browser's short-term cache.
    const net = fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request.url, { cache: 'no-cache' })).then(keep);
    if (!hit) return net;
    net.catch(() => {});
    const slow = new Promise(res => setTimeout(() => res(null), 2500));
    const r = await Promise.race([net.catch(() => null), slow]);
    return (r && r.ok) ? r : hit;
  }));
});
