// يفتح الصفحة من الجوال مباشرة حتى بدون شبكة، ويحدث النسخة في الخلفية إذا وجد الإنترنت
const C = 'hosh-3';
const FILES = ['./', 'config.js', 'manifest.webmanifest', 'icon.png', 'fonts.css', 'font-alexandria-arabic-700.woff2', 'font-alexandria-latin-700.woff2', 'font-ibm-arabic-400.woff2', 'font-ibm-latin-400.woff2', 'font-ibm-arabic-500.woff2', 'font-ibm-latin-500.woff2', 'font-ibm-arabic-700.woff2', 'font-ibm-latin-700.woff2', 'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hosh-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // شبكة ضعيفة: لا ننتظر Google طويلاً عند فتح الصفحة، والدخول المحفوظ يبقى
  if (u.hostname === 'securetoken.googleapis.com' || (u.hostname === 'identitytoolkit.googleapis.com' && u.pathname.endsWith('accounts:lookup'))) {
    const t = new AbortController(), k = setTimeout(() => t.abort(), 6000);
    return e.respondWith(fetch(r, { signal: t.signal }).finally(() => clearTimeout(k)));
  }
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(key);
    const fresh = fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok || x.type === 'opaque') c.put(key, x.clone()); return x; });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  }));
});
