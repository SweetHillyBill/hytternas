// Service worker: appens filer fungerar offline, och _blob/<id> hämtas ur Supabase Storage med inloggningen.
const CACHE = "hg-v3";
const SHELL = ["./", "index.html", "hg.js", "css/app.css", "vendor/supabase.js", "manifest.json", "icon-192.png", "icon-512.png", "kommuner.json", "ref/grodor.json", "pdfjs/pdf.min.mjs", "pdfjs/pdf.worker.min.mjs",
  "js/klar.js", "js/regler.js", "js/karna.js", "js/underlag.js", "js/tillsyn.js", "js/hem.js", "js/vaxt.js", "js/parm.js", "js/foretag.js", "js/temperatur.js", "js/djur.js", "js/tid.js", "js/registrera.js", "js/sok.js", "js/export.js", "js/start.js"];
const SB_URL = "https://npdstplyajciefkiahct.supabase.co";
const SB_KEY = "sb_publishable_SO3NyabDSYnTwqcphELq4A_KU8e239b";
let TOKEN = "";

function idbToken() {
  return new Promise((res) => {
    try {
      const r = indexedDB.open("hg", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => { try { const g = r.result.transaction("kv").objectStore("kv").get("token"); g.onsuccess = () => res(g.result || ""); g.onerror = () => res(""); } catch (_) { res(""); } };
      r.onerror = () => res("");
    } catch (_) { res(""); }
  });
}

self.addEventListener("message", (e) => { if (e.data && typeof e.data.token === "string") TOKEN = e.data.token; });
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("hg-") && k !== CACHE && k !== "hg-blobs").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function blob(req, id) {
  const bc = await caches.open("hg-blobs");
  const hit = await bc.match(req);
  if (hit) return hit;
  const t = TOKEN || (await idbToken());
  let r;
  try { r = await fetch(`${SB_URL}/storage/v1/object/authenticated/hg-files/${id.split("/").map(encodeURIComponent).join("/")}`, { headers: { Authorization: "Bearer " + t, apikey: SB_KEY } }); } catch (_) { return new Response("", { status: 503 }); }
  if (r.ok) { bc.put(req, r.clone()); }
  return r;
}

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const i = u.pathname.indexOf("/_blob/");
  if (i >= 0) { e.respondWith(blob(e.request, decodeURIComponent(u.pathname.slice(i + 7)))); return; }
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((ca) => ca.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || caches.match("index.html")))
  );
});
