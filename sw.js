/* تقيمي — عامل الخدمة: التطبيق بيفتح ويشتغل من غير نت.
   أي نسخة جديدة لازم تغيّر BUILD تحت، عشان المتصفح يشيل الكاش القديم ويجيب الجديد. */
const BUILD = 'taqimi-2026-12-30-113';
const CORE = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const CDN = [
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
];
/* كل اللي بيروح للسيرفر (فايرستور والدخول) مايتخزنش ولا يتلعب فيه */
const NEVER = /(^|\.)(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com$/;

/* التثبيت: بنحفظ النسخة الجديدة بالكامل الأول، وبعدها بس بناخد السيطرة.
   cache.add مش بيرجّع غير لما الملف يتخزن كامل، فالنسخة نص-نص مش بتتخزن. */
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

/* الصفحة بتسأل: إنت أنهي نسخة؟ */
self.addEventListener('message', (event) => {
    if (!event.data || event.data.type !== 'sw-build') return;
    const cl = event.source;
    if (cl && cl.postMessage) { try { cl.postMessage({ type: 'sw-build', build: BUILD }); } catch (e) {} }
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    let url;
    try { url = new URL(req.url); } catch (e) { return; }
    if (NEVER.test(url.hostname)) return;
    if (req.mode === 'navigate') { event.respondWith(navFirst(req)); return; }
    /* ملف التطبيق والصفحة: الشبكة الأول. لو فيه رفع جديد بيوصل على طول،
       ولو مفيش نت بيرجع للمحفوظ. كده عمره ما يخلط نسختين. */
    if (url.origin === self.location.origin && /\/(app\.js|index\.html)$/.test(url.pathname)) {
        event.respondWith(netFirst(req));
        return;
    }
    /* سكربتات فايربيز: عنوانها فيه رقم النسخة ومش بتتغير، فالمحفوظ مضمون */
    if (url.hostname === 'www.gstatic.com') { event.respondWith(cacheFirst(req)); return; }
    if (url.origin === self.location.origin) { event.respondWith(cacheFirst(req)); return; }
    event.respondWith(cacheFirst(req));
});

function timeout(ms) {
    return new Promise((resolve) => setTimeout(() => resolve(null), ms));
}

/* لو الكاش الحالي مش لاقي، بندور في أي كاش تاني قبل ما نقول مفيش */
async function anyCache(req) {
    try { return await caches.match(req, { ignoreSearch: false }); } catch (e) { return null; }
}

/* الصفحة نفسها: الشبكة الأول، وبعدها المحفوظ */
async function navFirst(req) {
    const cache = await caches.open(BUILD);
    try {
        const fresh = await Promise.race([fetch(req), timeout(6000)]);
        if (fresh && fresh.ok) {
            cache.put('./index.html', fresh.clone()).catch(() => {});
            return fresh;
        }
        if (fresh) return fresh;
    } catch (e) { /* أوفلاين */ }
    const hit = (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./')) || (await anyCache(req));
    if (hit) return hit;
    return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body style="font:16px system-ui;padding:24px;text-align:center">مفيش نت ومفيش نسخة محفوظة. افتح الصفحة مرة والنت شغال.</body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 200 });
}

/* الشبكة الأول بمهلة، وبعدها المحفوظ (وبدور في الكاش القديم لو لزم) */
async function netFirst(req) {
    const cache = await caches.open(BUILD);
    try {
        const fresh = await Promise.race([fetch(req), timeout(8000)]);
        if (fresh && fresh.ok) {
            cache.put(req, fresh.clone()).catch(() => {});
            return fresh;
        }
        if (fresh) return fresh;
    } catch (e) { /* أوفلاين */ }
    const hit = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || (await anyCache(req));
    if (hit) return hit;
    try { return await fetch(req); } catch (e) { return Response.error(); }
}

async function cacheFirst(req) {
    const cache = await caches.open(BUILD);
    const hit = (await cache.match(req, { ignoreSearch: true })) || (await cache.match(req));
    if (hit) return hit;
    try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => {});
        return fresh;
    } catch (e) {
        const alt = await anyCache(req);
        return alt || Response.error();
    }
}
