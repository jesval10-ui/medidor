// Guarda el programa en la tablet para que abra sin internet. Con internet, coge siempre lo último.
const CAJA = "medidor-1", COSAS = ["./", "index.html", "prueba.html", "manifest.webmanifest", "icono-192.png", "icono-512.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then((c) => c.addAll(COSAS))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("medidor-") && x !== CAJA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA), guardado = await caja.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) caja.put(e.request, r.clone()); return r; });
    if (!guardado) return red;
    const tarde = new Promise((ok) => setTimeout(() => ok(guardado), 3000));
    return Promise.race([red.then((r) => (r.ok ? r : guardado)).catch(() => guardado), tarde]);
  })());
});
