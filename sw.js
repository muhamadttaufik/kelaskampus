// Service worker: menyimpan "kulit" aplikasi supaya cepat dibuka & bisa diinstal.
// Data selalu diambil langsung dari server (tidak disimpan di HP).
var V = "kk-app-20261228d";
var SHELL = ["./", "index.html", "app.css?v=20261228d", "app.js?v=20261228d", "config.js?v=20261228d", "admin.js?v=20261228d", "guru.js?v=20261228d", "siswa.js?v=20261228d", "manifest.webmanifest",
  "img/mark.png", "img/full.png", "img/full-white.png", "img/mark-white.png", "img/icon-192.png", "img/icon-512.png", "img/ttd.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // API & CDN: langsung ke jaringan
  e.respondWith(fetch(e.request).then(function (r) {
    var c = r.clone(); caches.open(V).then(function (ca) { ca.put(e.request, c); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match("index.html"); }); }));
});
