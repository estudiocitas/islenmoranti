/* Guarda la página en el teléfono para que abra aunque internet esté
   lento o caído. Las páginas y datos.json se piden primero a internet
   (para tener lo último) y, si no hay conexión, se usa la copia guardada. */
var CACHE = "app-v9:" + self.registration.scope;
var BASE = [
  "./", "index.html", "datos.json", "manifest.webmanifest",
  "app.js", "textos.js", "contenido.js", "ejercicios.js", "mapa-cuerpo.js",
  "fonts.css", "temas.css", "marcellus.woff2", "marcellus-ext.woff2", "manrope.woff2", "manrope-ext.woff2",
  "icon-192.png", "icon-512.png",
  "panel.html", "panel.js", "textos-panel.js", "manifest-panel.webmanifest"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(BASE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* WhatsApp, GitHub, Instagram: directo */
  var path = url.pathname;
  var fresh = req.mode === "navigate" || /\.(html|json|js|css|webmanifest)$/.test(path) || path.endsWith("/");
  var key = url.origin + url.pathname; /* sin ?v=... */
  if (fresh) {
    e.respondWith(fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(key).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); });
    }));
  } else {
    e.respondWith(caches.match(key).then(function (r) {
      return r || fetch(req).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
        return res;
      });
    }));
  }
});
