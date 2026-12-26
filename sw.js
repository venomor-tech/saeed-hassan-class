/* تقيمي — عامل الخدمة: التطبيق بيفتح ويشتغل من غير نت.
   أي نسخة جديدة لازم تغيّر BUILD تحت، عشان المتصفح يشيل الكاش القديم ويجيب الجديد. */
const BUILD = 'taqimi-2026-12-25-107';
const CORE = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const CDN = [
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
];
/* كل اللي بيروح للسيرفر (فايرستور والدخول) مايتخزنش ولا يتلعب فيه */
const NEVER = /(^|\.)(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com$/;

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(BUILD);
        await Promise.all(CORE.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
        await Promise.all(CDN.map((u) => cache.add(new Request(u, { mode: 'cors' })).catch(() => {})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== BUILD).map((k) => caches.delete(k)));
        await self.clients.claim();
        const list = await self.clients.matchAll({ type: 'window' });
        list.forEach((cl) => { try { cl.postMessage({ type: 'sw-ready', build: BUILD }); } catch (e) {} });
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    let url;
    try { url = new URL(req.url); } catch (e) { return; }
    if (NEVER.test(url.hostname)) return;
    if (req.mode === 'navigate') { event.respondWith(navFirst(req)); return; }
    /* ملف التطبيق نفسه بيتجاب من الشبكة الأول كل مرة، عشان أي تعديل يوصل على طول
       ومن غير ما حد يفضل على نسخة قديمة — ولو مفيش نت بيخدم من المحفوظ */
    /* ملف التطبيق والصفحة: المحفوظ الأول (فتح فوري) والتحديث في الخلفية.
       أي نسخة جديدة بتوصل من الـinstall بتاع عامل الخدمة نفسه، مش باستنى الشبكة كل فتحة. */
    if (url.origin === self.location.origin && /\/(app\.js|index\.html)$/.test(url.pathname)) {
        event.respondWith(cacheFirst(req));
        return;
    }
    if (url.origin === self.location.origin) { event.respondWith(cacheFirst(req)); return; }
    event.respondWith(staleWhileRevalidate(req));
});

function timeout(ms) {
    return new Promise((resolve) => setTimeout(() => resolve(null), ms));
}

/* الصفحة نفسها: الشبكة الأول (عشان أي نسخة جديدة تبان)، ولو مفيش نت نخدمها من الكاش */
async function navFirst(req) {
    const cache = await caches.open(BUILD);
    const hit0 = (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./'));
    if (hit0) {
        /* عندنا نسخة محفوظة: بنخدمها على طول، وبنحدّثها في الخلفية */
        try { fetch(req).then((r) => { if (r && r.ok) cache.put('./index.html', r.clone()); }).catch(() => {}); } catch (e) { /* ignore */ }
        return hit0;
    }
    try {
        const fresh = await Promise.race([fetch(req), timeout(3500)]);
        if (fresh && fresh.ok) {
            cache.put('./index.html', fresh.clone());
            return fresh;
        }
    } catch (e) { /* أوفلاين */ }
    const hit = (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./'));
    if (hit) return hit;
    return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body style="font:16px system-ui;padding:24px;text-align:center">مفيش نت ومفيش نسخة محفوظة. افتح الصفحة مرة والنت شغال.</body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 200 });
}

/* الشبكة الأول بمهلة قصيرة، وبعدها المحفوظ */
async function freshFirst(req) {
    const cache = await caches.open(BUILD);
    try {
        const fresh = await Promise.race([fetch(req), timeout(2500)]);
        if (fresh && fresh.ok) {
            cache.put(req, fresh.clone());
            return fresh;
        }
        if (fresh) return fresh;
    } catch (e) { /* أوفلاين */ }
    const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match(req));
    if (hit) return hit;
    try { return await fetch(req); } catch (e) { return Response.error(); }
}

async function cacheFirst(req) {
    const cache = await caches.open(BUILD);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
    } catch (e) {
        return hit || Response.error();
    }
}

async function staleWhileRevalidate(req) {
    const cache = await caches.open(BUILD);
    const hit = await cache.match(req);
    const net = fetch(req).then((fresh) => {
        if (fresh && (fresh.ok || fresh.type === 'opaque')) cache.put(req, fresh.clone());
        return fresh;
    }).catch(() => null);
    return hit || (await net) || Response.error();
}
