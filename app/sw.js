// Amber Coffee app: keeps the app shell and photos on the phone so it opens fast, even with weak Wi-Fi.
const V = "amber-v43";
const SHELL = ["./", "index.html", "lang.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "img/logo-h-o.png", "img/logo-h-w.png", "img/logo-mark-o.png", "img/logo-mark-w.png",
  ...["signature-amber-latte", "flavoured-latte", "mocha", "mocha-frappe", "honey-matcha-latte", "matcha-frappe", "chocolate", "flavoured-chocolate", "black-forest-choc", "hazelnut-choc-frappe", "cappuccino", "spanish-latte", "cafe-latte", "salted-caramel-macchiato", "americano", "matcha-latte", "strawberry-matcha-latte", "australian-chocolate", "strawberry-chocolate", "strawberry-chocolate-frappe", "double-chocolate-frappe", "strawberry-matcha-frappe", "sparkling-honey-yuzu", "sparkling-mango", "sparkling-peach", "sparkling-strawberry-lychee", "sparkling-kiwi"].map(f => `img/${f}.webp`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return;
  if (r.mode === "navigate") { // newest page when online, saved copy when offline
    e.respondWith(fetch(r, { cache: "no-store" }).then(res => { const c = res.clone(); caches.open(V).then(x => x.put("index.html", c)); return res; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
});
