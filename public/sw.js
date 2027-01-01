// Lets the installed app open without a connection, and shows the daily reminder.
// Pages are always fetched fresh when there is a connection. The copies are only for when there is none.
const VERSION = "v1";
const SHELL = `shell-${VERSION}`; // the offline page and icons
const PAGES = `pages-${VERSION}`; // the signed-in learner's own pages, forgotten when the account changes
const FILES = `files-${VERSION}`; // scripts, styles and fonts, whose names change when they do
const MAX_PAGES = 30;
const MAX_FILES = 400;
const PRECACHE = ["/offline.html", "/icons/icon-192.png"];
/** Never kept: signing in, and pages about the account itself. */
const PRIVATE = ["/login", "/signup", "/settings", "/admin", "/api"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => ![SHELL, PAGES, FILES].includes(name)).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

const isPrivate = (path) => PRIVATE.some((start) => path === start || path.startsWith(`${start}/`));
const isFile = (path) =>
  path.startsWith("/_next/static/") || path.startsWith("/icons/") || path.startsWith("/models/") || path.startsWith("/town25/fonts/");

async function trim(name, most) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - most)).map((key) => cache.delete(key)));
}

/** Only a page that came back as asked. A redirect means the sign-in has ended. */
const keepable = (response) =>
  response.ok && !response.redirected && (response.headers.get("content-type") || "").includes("text/html");

async function keepPage(url, response) {
  const cache = await caches.open(PAGES);
  await cache.delete(url);
  await cache.put(url, response);
  await trim(PAGES, MAX_PAGES);
}

async function keepFiles(urls) {
  const cache = await caches.open(FILES);
  await Promise.all(
    urls.map(async (url) => {
      if (await cache.match(url)) return;
      const response = await fetch(url).catch(() => null);
      if (response && response.ok) await cache.put(url, response);
    }),
  );
  await trim(FILES, MAX_FILES);
}

/** Fetches pages before they are needed, with the scripts and styles they ask for. */
async function keepAhead(pages, files) {
  const wanted = new Set(files);
  for (const page of pages) {
    const response = await fetch(page, { headers: { accept: "text/html" } }).catch(() => null);
    if (!response || !keepable(response)) continue;
    const html = await response.clone().text();
    for (const [url] of html.matchAll(/\/_next\/static\/[^"'\\\s)]+/g)) wanted.add(url);
    await keepPage(new URL(page, self.location.origin).href, response);
  }
  await keepFiles([...wanted].filter((url) => isFile(new URL(url, self.location.origin).pathname)));
}

async function openPage(event) {
  const url = new URL(event.request.url);
  try {
    const response = await fetch(event.request);
    if (!isPrivate(url.pathname) && keepable(response)) event.waitUntil(keepPage(url.href, response.clone()));
    return response;
  } catch {
    // The street is one page whatever house a link asks for, so any kept copy of it will do.
    const kept = (await caches.match(url.href, { cacheName: PAGES, ignoreVary: true })) ||
      (url.pathname === "/street" && (await caches.match(url.href, { cacheName: PAGES, ignoreVary: true, ignoreSearch: true })));
    return kept || (await caches.match("/offline.html")) || Response.error();
  }
}

async function openFile(event) {
  const kept = await caches.match(event.request, { cacheName: FILES, ignoreVary: true });
  if (kept) return kept;
  const response = await fetch(event.request);
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(caches.open(FILES).then((cache) => cache.put(event.request, copy)).then(() => trim(FILES, MAX_FILES)));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Another account may follow, so the pages kept for this one go.
  const accountChanges =
    (url.pathname.startsWith("/api/auth/") && request.method === "POST") ||
    (url.pathname === "/api/user/data" && request.method === "DELETE") ||
    (request.mode === "navigate" && (url.pathname === "/login" || url.pathname === "/signup"));
  if (accountChanges) event.waitUntil(caches.delete(PAGES));

  if (request.method !== "GET") return;
  if (request.mode === "navigate") event.respondWith(openPage(event));
  else if (isFile(url.pathname)) event.respondWith(openFile(event));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "keep") event.waitUntil(keepAhead(event.data.pages, event.data.files));
});

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {
    // A reminder with no words still says something.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "NihoLearn", {
      body: message.body || "Time for a little Japanese.",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge.png",
      tag: "daily-reminder",
      data: { url: message.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const open = windows[0];
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
