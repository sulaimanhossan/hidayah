/* হিদায়াহ — Service Worker: অ্যাপ শেল ক্যাশ (অফলাইনে অ্যাপ খোলার জন্য) */
var CACHE = 'hidayah-shell-v24';
var SHELL = ['./', './index.html', './SolaimanLipi.ttf'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  /* Cross-origin API (Aladhan, AlQuran Cloud ইত্যাদি): হাত দেব না — অ্যাপ নিজে localStorage-এ ডাটা ক্যাশ করে */
  if (url.origin !== self.location.origin) return;
  /* Same-origin: network-first, অফলাইনে ক্যাশ থেকে */
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
