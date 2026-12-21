importScripts("./range.js?v=20");

const CACHE_NAME = "xotiicduck-portable-v21-adaptive-ui-for-you-fix-studio-22.3.7-xm12b";
const MEDIA_CACHE = "xotiic-media-v1";
const scoped = (file) => new URL(file, self.registration.scope).href;
const CATALOG_URL = scoped("./catalog.js");
const RELEASE_URL = scoped("./app-release.json");
const SHELL = [
  "./ui/identity.js?v=22.3.8", "./ui/identity.css?v=22.3.8", "./ui/assets/xm-192.png?v=20261221", "./ui/assets/xm-512.png?v=20261221",
  "./sessions/credits.js?v=22.3.7",
  "./sessions/profiles.json",
  "./app-updates/banner.png",

  "./sessions/start.js?v=22.3.8",
  "./sessions/player.js?v=22.3.8",
  "./sessions/player.css?v=22.3.1",
  "./sessions/portraits-0.webp",
  "./sessions/portraits-1.webp",
  "./sessions/portraits-2.webp",
  "./sessions/portraits-3.webp",
  "./sessions/portraits-4.webp",
  "./sessions/portraits-5.webp",
  "./sessions/portraits-6.webp",
  "./sessions/portraits-7.webp",
  "./sessions/portraits-8.webp",
  "./sessions/portraits-9.webp",
  "./sessions/portraits-10.webp",
  "./sessions/portraits-11.webp",
  "./sessions/will-serfort.webp",

  "./app-release.json",
  "./app-updates/model.js?v=22.3.0",
  "./app-updates/runtime.js?v=22.3.0",
  "./ui/shared.css?v=1",
  "./ui/player.css?v=1",
  "./ui/console.css?v=1",
  "./ui/console.js?v=1",
  "./ui/assets/artist.png",
  "./ui/assets/xd-classic.svg",
  "./ui/assets/xd-anime.svg",
  "./ui/assets/heading.ttf",
  "./app-updates/notice.css?v=1",

  "./",
  "./index.html",
  "./theme.js?v=20.1",
  "./styles.css?v=20",
  "./player-hotfix.css?v=1",
  "./layout.css?v=20",
  "./anime-theme.css?v=20",
  "./update-13-14.css?v=20",
  "./update-15-16.css?v=20",
  "./update-17-18.css?v=21.0.1",
  "./update-19-20.css?v=20",
  "./update-20-1.css?v=20.1.1",
  "./update-21.css?v=21.0.0",
  "./catalog.js",
  "./range.js?v=20",
  "./offline.js?v=20",
  "./app.js?v=22.3.5",
  "./download-manager.js?v=20",
  "./discovery.js?v=20",
  "./storage-tools.js?v=20",
  "./online-config.js?v=20",
  "./online-platform.js?v=20",
  "./device-output.js?v=22.3.5",
  "./connected-devices.js?v=22.3.5",
  "./manifest.webmanifest?v=22.3.8",
  "./favicon.svg?v=20261218",
  "./apple-touch-icon.png?v=20261218",
  "./icon-192.png?v=20261218",
  "./icon-512.png?v=20261218",
  "./icon-maskable-192.png?v=20261218",
  "./icon-maskable-512.png?v=20261218",
].map(scoped);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("xotiicduck-portable-") && key !== CACHE_NAME).map((key) => caches.delete(key))
    )),
    self.clients.claim(),
  ]));
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET") return;
  if (url.href === scoped("./sessions/profiles.json")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(new Request(request,{cache:"no-store"}));
        if (response.ok) await cache.put(request,response.clone());
        return response;
      } catch { return (await cache.match(request)) || Response.error(); }
    })()); return;
  }
  if (url.origin === self.location.origin && url.href.split("?")[0] === RELEASE_URL) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try { const response = await fetch(new Request(request, {cache:"no-store"}));
        if (!response.ok) throw new Error("App selection unavailable");
        await cache.put(RELEASE_URL, response.clone()); return response;
      } catch { return (await cache.match(RELEASE_URL)) || Response.error(); }
    })()); return;
  }
  if (url.origin === self.location.origin && /\/app-updates\/banner\.(png|jpg|webp)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(new Request(request,{cache:'no-store'}));
        if(response.ok) await cache.put(url.pathname,response.clone());
        return response;
      } catch {return (await cache.match(url.pathname)) || cache.match(scoped('./ui/assets/artist.png'));}
    })()); return;
  }


  if (url.href.split("?")[0] === CATALOG_URL) {
    event.respondWith(
      fetch(new Request(request, { cache: "no-store" }))
        .then((response) => {
          if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(CATALOG_URL, response.clone()));
          return response;
        })
        .catch(() => caches.match(CATALOG_URL))
    );
    return;
  }

  const isAudio = url.origin === self.location.origin && /\/music\/[^/]+\.mp3$/i.test(url.pathname);
  const isCover = url.origin === self.location.origin && /\/covers\/[^/]+\.(?:jpe?g|png|webp)$/i.test(url.pathname);
  if (isAudio || isCover) {
    event.respondWith((async () => {
      const cache = await caches.open(MEDIA_CACHE);
      const cached = await cache.match(url.href);
      if (cached && request.headers.has("range")) return self.XotiicRange.createPartialResponse(request, cached);
      if (cached) return cached;
      return fetch(request);
    })());
    return;
  }

  if (request.headers.has("range")) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(scoped("./index.html"))));
    return;
  }
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
