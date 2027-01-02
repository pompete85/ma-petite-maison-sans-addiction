/* Cache doux de Ma petite maison sans addiction.
   Pages et code : réseau d'abord (toujours la dernière version),
   cache en secours hors ligne. Images : cache d'abord, elles sont légères.
   Changer le numéro de version ci-dessous à chaque grosse mise à jour. */
var CACHE = "mpm-sans-addiction-v20";
var ESSENTIEL = [
  "./",
  "./index.html",
  "./telecharger.html",
  "./confidentialite.html",
  "./conditions.html",
  "./stats.html",
  "./style.css",
  "./app.js",
  "./stats.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./assets/img-001.webp"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ESSENTIEL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms.map(function (nom) {
        return nom === CACHE ? null : caches.delete(nom);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;

  var estImage = /\.(webp|png|jpg|jpeg|svg)$/i.test(url.pathname);
  if (estImage) {
    e.respondWith(
      caches.match(e.request).then(function (enCache) {
        var reseau = fetch(e.request).then(function (rep) {
          if (rep.ok) {
            var copie = rep.clone();
            caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
          }
          return rep;
        }).catch(function () { return enCache; });
        return enCache || reseau;
      })
    );
    return;
  }

  e.respondWith(
    fetch(e.request).then(function (rep) {
      if (rep.ok) {
        var copie = rep.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
      }
      return rep;
    }).catch(function () {
      return caches.match(e.request).then(function (enCache) {
        return enCache || caches.match("./index.html");
      });
    })
  );
});
