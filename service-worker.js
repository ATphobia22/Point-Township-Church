"use strict";
const CACHE_PREFIX = "point-township-church";
const SHELL_CACHE = CACHE_PREFIX + "-shell-v5";
const CONTENT_CACHE = CACHE_PREFIX + "-content-v3";
const BIBLE_CACHE = CACHE_PREFIX + "-bible-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./bible.html",
  "./prayer.html",
  "./testimonies.html",
  "./media.html",
  "./resources.html",
  "./quizzing.html",
  "./history.html",
  "./assets/church-gallery/youre-welcome-here.jpg",
  "./assets/quizzing-core.js",
  "./assets/quizzing-questions.js",
  "./offline.html",
  "./manifest.webmanifest",
  "./assets/church-icon.svg",
  "./content/site-content.public.json",
  "./data/church.sqlite"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const results = await Promise.allSettled(CORE_ASSETS.map(asset => cache.add(asset)));
    const failures = results
      .map((result, index) => result.status === "rejected" ? CORE_ASSETS[index] : null)
      .filter(Boolean);
    if (failures.length) {
      console.warn("Some Point Township offline assets were not cached:", failures);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && ![SHELL_CACHE, CONTENT_CACHE, BIBLE_CACHE].includes(name))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.status === 200 && response.type !== "opaque") {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.status === 200 && response.type !== "opaque") {
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.headers.has("range") || request.destination === "audio" || request.destination === "video") return;
  const url = new URL(request.url);

  if (url.hostname === "api.getbible.net" && url.pathname.startsWith("/v2/kjv/")) {
    event.respondWith(networkFirst(request, BIBLE_CACHE).catch(() =>
      new Response(JSON.stringify({ error: "This Bible chapter is not cached yet. Connect to the internet and open it once to make it available offline." }), {
        status: 503,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      })
    ));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (url.pathname.endsWith("/content/site-content.public.json") || url.pathname.endsWith("/data/church.sqlite")) {
    event.respondWith(networkFirst(request, CONTENT_CACHE).catch(async () => {
      const shell = await caches.open(SHELL_CACHE);
      const fallback = await shell.match(request);
      if (fallback) return fallback;
      return new Response("This church resource is not available offline yet.", { status: 503 });
    }));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, SHELL_CACHE).catch(async () => {
      const cache = await caches.open(SHELL_CACHE);
      return (await cache.match(request)) || (await cache.match("./offline.html")) || Response.error();
    }));
    return;
  }

  event.respondWith(cacheFirst(request, SHELL_CACHE).catch(() => Response.error()));
});
