const CACHE_NAME = "xotiic-upload-v21-artwork-vault-studio-22.3.7-xm13-catalogdrafts2";
const SHARED_DB = "xotiic-upload-share-inbox-v1";
const SHARED_STORE = "files";
const scoped = (file) => new URL(file, self.registration.scope).href;
const RELEASE_URL = scoped("../app-release.json");
const SHELL = [
  "./release.css?v=22.3.11",
  "./release.js?v=22.3.9",
  "../ui/identity.js?v=22.3.8", "../ui/identity.css?v=22.3.8", "../ui/assets/xs-192.png?v=20261221", "../ui/assets/xs-512.png?v=20261221",
  "../sessions/credits.js?v=22.3.7",
  "../sessions/profiles.json",
  "../app-updates/banner.png",
  "./device.js?v=22.3.11",
  "./cast.js?v=22.3.7",
  "./studio22.css?v=22.3.7",
  "../sessions/portraits-0.webp",
  "../sessions/portraits-1.webp",
  "../sessions/portraits-2.webp",
  "../sessions/portraits-3.webp",
  "../sessions/portraits-4.webp",
  "../sessions/portraits-5.webp",
  "../sessions/portraits-6.webp",
  "../sessions/portraits-7.webp",
  "../sessions/portraits-8.webp",
  "../sessions/portraits-9.webp",
  "../sessions/portraits-10.webp",
  "../sessions/portraits-11.webp",
  "../sessions/will-serfort.webp",

  "../app-release.json",
  "../app-updates/model.js?v=22.3.0",
  "../app-updates/runtime.js?v=22.3.0",
  "../ui/shared.css?v=1",
  "../ui/player.css?v=1",
  "../ui/console.css?v=1",
  "../ui/console.js?v=1",
  "../ui/assets/artist.png",
  "../ui/assets/xd-classic.svg",
  "../ui/assets/xd-anime.svg",
  "../ui/assets/heading.ttf",
  "../app-updates/notice.css?v=1",
  "../app-updates/controls.css?v=1",
  "../app-updates/github-release.js?v=1",
  "../app-updates/controls.js?v=1",

  "./",
  "./index.html",
  "./styles.css?v=20",
  "./update-12.css?v=20",
  "./update-13-14.css?v=20",
  "./update-15-16.css?v=20",
  "./admin-hotfix.css?v=20.1",
  "./admin-player-v2.css?v=20.2",
  "./update-21.css?v=21.0.0",
  "./theme-sync.js?v=22.3.8",
  "./config.js?v=20",
  "./crypto.js?v=20",
  "./github.js?v=22.3.11",
  "./app.js?v=22.3.11",
  "./studio.js?v=20",
  "./artwork-vault.js?v=21.0.0",
  "./manifest.webmanifest?v=22.3.8",
  "../favicon.svg?v=20261218",
  "../apple-touch-icon.png?v=20261218",
  "../icon-192.png?v=20261218",
  "../icon-512.png?v=20261218",
  "../icon-maskable-192.png?v=20261218",
  "../icon-maskable-512.png?v=20261218"
].map(scoped);

const openSharedDb = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(SHARED_DB, 1);
  request.onupgradeneeded = () => {
    if (!request.result.objectStoreNames.contains(SHARED_STORE)) request.result.createObjectStore(SHARED_STORE, { keyPath: "id", autoIncrement: true });
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const storeSharedFiles = async (files) => {
  const db = await openSharedDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(SHARED_STORE, "readwrite");
    const store = transaction.objectStore(SHARED_STORE);
    files.forEach((file) => store.add({ file, receivedAt: Date.now() }));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("xotiic-upload-") && key !== CACHE_NAME).map((key) => caches.delete(key))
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
  if (request.method === "POST" && url.origin === self.location.origin && url.pathname.endsWith("/admin/share-target")) {
    event.respondWith((async () => {
      try {
        const form = await request.formData();
        const files = [...form.getAll("audio"), ...form.getAll("cover")].filter((item) => item instanceof Blob && item.size > 0);
        if (files.length) await storeSharedFiles(files);
        return Response.redirect(scoped("./?panel=upload&shared=1"), 303);
      } catch {
        return Response.redirect(scoped("./?panel=upload&shared=error"), 303);
      }
    })());
    return;
  }
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.href === scoped("../sessions/profiles.json")) {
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
    event.respondWith(fetch(new Request(request, {cache:"no-store"}))); return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(scoped("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
