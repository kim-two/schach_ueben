// Service Worker: speichert alle Dateien des Spiels auf dem Gerät,
// damit es auch ohne Internet läuft.
//
// WICHTIG: Bei jeder Veröffentlichung CACHE_VERSION erhöhen (und VERSION in js/main.js),
// sonst sehen Geräte, die das Spiel schon geöffnet hatten, die alte Fassung.
// Neue Dateien unten in DATEIEN eintragen.
const CACHE_VERSION = "0.10.2";
const CACHE_NAME = `schach-${CACHE_VERSION}`;

const DATEIEN = [
  "./",
  "index.html",
  "css/style.css",
  "js/main.js",
  "js/spiel.js",
  "js/regeln.js",
  "js/schach.js",
  "js/stationen.js",
  "js/figuren.js",
  "js/sprache.js",
  "js/klang.js",
  "js/speicher.js",
  "js/aufnahmen.js",
  "js/sprueche.js",
  "audio/ole-01.mp3",
  "audio/ole-02.mp3",
  "audio/ole-03.mp3",
  "audio/ole-04.mp3",
  "audio/ole-05.mp3",
  "audio/ole-06.mp3",
  "audio/ole-07.mp3",
  "audio/ole-08.mp3",
  "audio/ole-09.mp3",
  "audio/ole-10.mp3",
  "audio/ole-11.mp3",
  "audio/ole-12.mp3",
  "audio/ole-13.mp3",
  "audio/ole-14.mp3",
  "audio/ole-15.mp3",
  "audio/ole-17.mp3",
  "audio/ole-18.mp3",
  "audio/ole-19.mp3",
  "audio/ole-20.mp3",
  "audio/ole-21.mp3",
  "audio/ole-22.mp3",
  "audio/ole-23.mp3",
  "audio/ole-25.mp3",
  "audio/ole-26.mp3",
  "audio/flitz-01.mp3",
  "audio/flitz-02.mp3",
  "audio/flitz-03.mp3",
  "audio/flitz-04.mp3",
  "audio/flitz-05.mp3",
  "audio/flitz-06.mp3",
  "audio/flitz-07.mp3",
  "audio/flitz-08.mp3",
  "audio/flitz-09.mp3",
  "audio/flitz-10.mp3",
  "audio/flitz-11.mp3",
  "audio/flitz-12.mp3",
  "audio/flitz-13.mp3",
  "audio/flitz-14.mp3",
  "audio/flitz-15.mp3",
  "audio/flitz-17.mp3",
  "audio/flitz-18.mp3",
  "audio/flitz-19.mp3",
  "audio/flitz-20.mp3",
  "audio/flitz-21.mp3",
  "audio/flitz-22.mp3",
  "audio/flitz-23.mp3",
  "audio/flitz-24.mp3",
  "audio/flitz-25.mp3",
  "audio/flitz-26.mp3",
  "audio/flitz-27.mp3",
  "audio/flitz-28.mp3",
  "audio/flitz-29.mp3",
  "audio/flitz-30.mp3",
  "audio/flitz-31.mp3",
  "audio/flitz-32.mp3",
  "audio/flitz-33.mp3",
  "audio/flitz-34.mp3",
  "audio/flitz-35.mp3",
  "audio/flitz-36.mp3",
  "audio/flitz-37.mp3",
  "audio/flitz-38.mp3",
  "audio/flitz-39.mp3",
  "audio/flitz-40.mp3",
  "audio/flitz-41.mp3",
  "audio/flitz-42.mp3",
  "audio/flitz-43.mp3",
  "audio/flitz-44.mp3",
  "audio/flitz-45.mp3",
  "audio/flitz-46.mp3",
  "audio/flitz-47.mp3",
  "audio/flitz-48.mp3",
  "audio/ole-spruch-01.mp3",
  "audio/ole-spruch-02.mp3",
  "audio/ole-spruch-03.mp3",
  "audio/ole-spruch-04.mp3",
  "audio/ole-spruch-05.mp3",
  "audio/ole-spruch-06.mp3",
  "audio/ole-spruch-07.mp3",
  "audio/ole-spruch-08.mp3",
  "audio/ole-spruch-09.mp3",
  "audio/ole-spruch-10.mp3",
  "audio/ole-spruch-11.mp3",
  "audio/ole-spruch-12.mp3",
  "audio/ole-spruch-13.mp3",
  "audio/ole-spruch-14.mp3",
  "audio/ole-spruch-15.mp3",
  "audio/ole-spruch-16.mp3",
  "audio/ole-spruch-17.mp3",
  "audio/ole-spruch-18.mp3",
  "audio/ole-spruch-19.mp3",
  "audio/ole-spruch-20.mp3",
  "audio/ole-spruch-21.mp3",
  "audio/ole-spruch-22.mp3",
  "audio/ole-spruch-23.mp3",
  "audio/ole-spruch-24.mp3",
  "audio/ole-spruch-25.mp3",
  "audio/ole-spruch-26.mp3",
  "audio/ole-spruch-27.mp3",
  "audio/ole-spruch-28.mp3",
  "audio/ole-spruch-29.mp3",
  "audio/ole-spruch-30.mp3",
  "audio/ole-spruch-31.mp3",
  "audio/ole-spruch-32.mp3",
  "audio/ole-spruch-33.mp3",
  "audio/ole-spruch-34.mp3",
  "audio/ole-spruch-35.mp3",
  "audio/ole-spruch-36.mp3",
  "audio/ole-spruch-37.mp3",
  "audio/ole-spruch-38.mp3",
  "audio/ole-spruch-39.mp3",
  "audio/ole-spruch-40.mp3",
  "audio/ole-spruch-41.mp3",
  "audio/flitz-spruch-01.mp3",
  "audio/flitz-spruch-02.mp3",
  "audio/flitz-spruch-03.mp3",
  "audio/flitz-spruch-04.mp3",
  "audio/flitz-spruch-05.mp3",
  "audio/flitz-spruch-06.mp3",
  "audio/flitz-spruch-07.mp3",
  "audio/flitz-spruch-08.mp3",
  "audio/flitz-spruch-09.mp3",
  "audio/flitz-spruch-10.mp3",
  "audio/flitz-spruch-11.mp3",
  "audio/flitz-spruch-12.mp3",
  "audio/flitz-spruch-13.mp3",
  "audio/flitz-spruch-14.mp3",
  "audio/flitz-spruch-15.mp3",
  "audio/flitz-spruch-16.mp3",
  "audio/flitz-spruch-17.mp3",
  "audio/schnueffel-start.mp3",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    // cache: "reload" holt die Dateien garantiert frisch vom Server
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(DATEIEN.map((datei) => new Request(datei, { cache: "reload" })))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Alte Versionen aufräumen
  event.waitUntil(
    caches.keys().then((namen) =>
      Promise.all(namen.filter((n) => n.startsWith("schach-") && n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Netz zuerst (damit Updates sofort ankommen), ohne Internet aus dem Speicher.
self.addEventListener("fetch", (event) => {
  const anfrage = event.request;
  if (anfrage.method !== "GET" || new URL(anfrage.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(anfrage.url, { cache: "no-cache", credentials: "same-origin" })
      .then((antwort) => {
        if (antwort.ok) {
          const kopie = antwort.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(anfrage, kopie));
        }
        return antwort;
      })
      .catch(() => caches.match(anfrage, { ignoreSearch: true }))
  );
});
