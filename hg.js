// Kopplar appen till Supabase (Fokus Calle) i stället för Claudes lagring.
// Ger window.hgReady en "claude"-liknande yta: use("db"), use("assets"), use("downloads").
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SB_URL = "https://npdstplyajciefkiahct.supabase.co";
const SB_KEY = "sb_publishable_SO3NyabDSYnTwqcphELq4A_KU8e239b";
const BUCKET = "hg-files";
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
window.hgSb = sb;

/* ---------- token till service worker (för bilder och pdf) ---------- */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("hg", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function putToken(t) {
  try {
    const d = await idb();
    await new Promise((res) => { const tx = d.transaction("kv", "readwrite"); tx.objectStore("kv").put(t || "", "token"); tx.oncomplete = res; tx.onerror = res; });
  } catch (_) {}
  if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ token: t || "" });
}
sb.auth.onAuthStateChange((_e, s) => { putToken(s && s.access_token); });

async function swReady() {
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("sw.js", { scope: "./" });
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((res) => { navigator.serviceWorker.addEventListener("controllerchange", res, { once: true }); setTimeout(res, 3000); });
    }
  } catch (_) {}
}

/* ---------- inloggning ---------- */
function loginForm(msg) {
  return new Promise((resolve) => {
    let o = document.getElementById("hgLogin");
    if (!o) { o = document.createElement("div"); o.id = "hgLogin"; document.body.appendChild(o); }
    let mode = "in";
    const draw = (m) => {
      o.innerHTML = `<form class="hgl"><h1>Gårdens administration</h1><p>${mode === "in" ? "Logga in på ditt konto." : "Skapa ett konto för ditt företag."}</p>
        <label>E-post<input name="em" type="email" autocomplete="username" required></label>
        <label>Lösenord<input name="pw" type="password" autocomplete="${mode === "in" ? "current-password" : "new-password"}" minlength="8" required></label>
        <p class="hgerr" ${m ? "" : "hidden"}></p><button type="submit">${mode === "in" ? "Logga in" : "Skapa konto"}</button>
        <p class="hgalt"><a href="#" data-m="1">${mode === "in" ? "Nytt här? Skapa konto" : "Har du redan konto? Logga in"}</a></p></form>`;
      if (m) o.querySelector(".hgerr").textContent = m;
      o.querySelector("[data-m]").addEventListener("click", (e) => { e.preventDefault(); mode = mode === "in" ? "up" : "in"; draw(""); });
      o.querySelector("form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target, bt = f.querySelector("button"), er = f.querySelector(".hgerr");
        bt.disabled = true; bt.textContent = mode === "in" ? "Loggar in…" : "Skapar konto…";
        const cred = { email: f.em.value.trim(), password: f.pw.value };
        const { data, error } = mode === "in" ? await sb.auth.signInWithPassword(cred) : await sb.auth.signUp({ ...cred, options: { emailRedirectTo: location.origin + location.pathname } });
        if (error) { bt.disabled = false; bt.textContent = mode === "in" ? "Logga in" : "Skapa konto"; er.hidden = false; er.textContent = mode === "in" ? "Fel e-post eller lösenord." : "Kunde inte skapa konto: " + error.message; return; }
        if (!data.session) { er.hidden = false; er.textContent = "Kontot är skapat. Öppna länken i mailet vi skickade och logga sedan in här."; mode = "in"; bt.disabled = false; bt.textContent = "Logga in"; return; }
        o.remove(); resolve(data.session);
      });
    };
    draw(msg);
  });
}
async function ensureLogin() {
  const { data } = await sb.auth.getSession();
  if (data.session) return data.session;
  return loginForm();
}

/* ---------- företag ---------- */
let ORG = null;
function orgForm(orgs) {
  return new Promise((resolve) => {
    let o = document.getElementById("hgLogin");
    if (!o) { o = document.createElement("div"); o.id = "hgLogin"; document.body.appendChild(o); }
    o.innerHTML = `<form class="hgl"><h1>${orgs.length ? "Välj företag" : "Välkommen"}</h1>
      ${orgs.length ? `<div class="hgorgs">${orgs.map((x) => `<button type="button" data-org="${x.id}">${x.name.replace(/[<>&]/g, "")}</button>`).join("")}</div><p>eller lägg till ett nytt företag</p>` : `<p>Börja med att lägga till ditt företag. Sedan får du välja verksamheter, län och kommun.</p>`}
      <label>Företagets namn<input name="nm" required placeholder="Till exempel Exempelgården"></label>
      <p class="hgerr" hidden></p><button type="submit">Lägg till företaget</button></form>`;
    o.querySelectorAll("[data-org]").forEach((b) => b.addEventListener("click", () => { o.remove(); resolve(orgs.find((x) => x.id === b.dataset.org)); }));
    o.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nm = e.target.nm.value.trim(), bt = e.target.querySelector('button[type="submit"]');
      bt.disabled = true; bt.textContent = "Skapar…";
      const { data, error } = await sb.rpc("hg_create_org", { p_name: nm });
      if (error) { bt.disabled = false; bt.textContent = "Lägg till företaget"; const p = e.target.querySelector(".hgerr"); p.hidden = false; p.textContent = error.message; return; }
      o.remove(); resolve({ id: data, name: nm, fresh: true });
    });
  });
}
async function pickOrg() {
  const { data, error } = await sb.from("hg_orgs").select("id,name").order("created_at");
  const orgs = error ? [] : data || [];
  window.hgOrgs = orgs;
  let want = null; try { want = localStorage.getItem("hgOrg"); } catch (_) {}
  let org = orgs.find((x) => x.id === want) || (orgs.length === 1 ? orgs[0] : null);
  if (!org || new URLSearchParams(location.search).has("nyttforetag")) org = await orgForm(orgs);
  try { localStorage.setItem("hgOrg", org.id); } catch (_) {}
  ORG = org.id; window.hgOrg = org;
  return org;
}
window.hgSwitchOrg = (id) => { try { if (id) localStorage.setItem("hgOrg", id); else localStorage.removeItem("hgOrg"); } catch (_) {} location.href = location.pathname + (id ? "" : "?nyttforetag=1"); };

/* ---------- databas som Claudes db ---------- */
const cache = new Map();          // path -> data
const loaded = new Set();         // samlingar som lästs in
const collL = new Map();          // coll -> Set(fn)
const docL = new Map();           // path -> Set(fn)
const split = (p) => { const i = p.lastIndexOf("/"); return [p.slice(0, i), p.slice(i + 1)]; };
const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
const docSnap = (path) => { const d = cache.get(path); return { id: split(path)[1], exists: d !== undefined, data: () => clone(d) }; };
const collSnap = (coll) => {
  const docs = [];
  for (const [p, d] of cache) if (split(p)[0] === coll) docs.push({ id: split(p)[1], exists: true, data: () => clone(d) });
  return { docs, size: docs.length, empty: !docs.length };
};
function notify(path) {
  const [coll] = split(path);
  (docL.get(path) || []).forEach((f) => { try { f(docSnap(path)); } catch (e) { console.error(e); } });
  (collL.get(coll) || []).forEach((f) => { try { f(collSnap(coll)); } catch (e) { console.error(e); } });
}
async function loadColl(coll) {
  if (loaded.has(coll)) return;
  let from = 0;
  for (;;) {
    const { data, error } = await sb.from("hg_docs").select("path,data").eq("org_id", ORG).eq("coll", coll).range(from, from + 999);
    if (error) throw { code: error.code || "db_error", message: error.message };
    for (const r of data) cache.set(r.path, r.data);
    if (data.length < 1000) break;
    from += 1000;
  }
  loaded.add(coll);
}
let rt = null;
function realtime() {
  if (rt) return;
  rt = sb.channel("hg_docs_" + ORG).on("postgres_changes", { event: "*", schema: "public", table: "hg_docs", filter: "org_id=eq." + ORG }, (p) => {
    if (p.eventType === "DELETE") { const path = p.old && p.old.path; if (path && cache.has(path)) { cache.delete(path); notify(path); } return; }
    const r = p.new; if (!r || !r.path) return;
    if (JSON.stringify(cache.get(r.path)) === JSON.stringify(r.data)) return;
    cache.set(r.path, r.data); notify(r.path);
  }).subscribe();
}
async function upsert(path, data) {
  const [coll] = split(path);
  cache.set(path, clone(data)); notify(path);
  const { error } = await sb.from("hg_docs").upsert({ org_id: ORG, path, coll, data }, { onConflict: "org_id,path" });
  if (error) throw { code: error.code || "db_error", message: error.message };
}
const db = {
  doc(path) {
    return {
      id: split(path)[1], path,
      async get() { await loadColl(split(path)[0]); return docSnap(path); },
      async set(data) { await upsert(path, data); },
      async update(patch) {
        await loadColl(split(path)[0]);
        const cur = cache.get(path) || {};
        await upsert(path, { ...cur, ...patch });
      },
      async delete() {
        cache.delete(path); notify(path);
        const { error } = await sb.from("hg_docs").delete().eq("org_id", ORG).eq("path", path);
        if (error) throw { code: error.code || "db_error", message: error.message };
      },
      onSnapshot(fn, err) {
        const s = docL.get(path) || new Set(); s.add(fn); docL.set(path, s);
        loadColl(split(path)[0]).then(() => fn(docSnap(path))).catch((e) => err && err(e));
        realtime();
        return () => s.delete(fn);
      },
    };
  },
  collection(coll) {
    return {
      async add(data) {
        const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, "").slice(0, 20);
        await upsert(coll + "/" + id, data);
        return { id, path: coll + "/" + id };
      },
      async get() { await loadColl(coll); return collSnap(coll); },
      onSnapshot(fn, err) {
        const s = collL.get(coll) || new Set(); s.add(fn); collL.set(coll, s);
        loadColl(coll).then(() => fn(collSnap(coll))).catch((e) => err && err(e));
        realtime();
        return () => s.delete(fn);
      },
    };
  },
};

/* ---------- filer ---------- */
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "application/pdf": "pdf", "text/plain": "txt" };
const assets = {
  async upload(blob) {
    const type = blob.type || "application/octet-stream";
    const id = ORG + "/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + (EXT[type] ? "." + EXT[type] : "");
    const { error } = await sb.storage.from(BUCKET).upload(id, blob, { contentType: type, upsert: false });
    if (error) throw { code: "upload_failed", message: error.message };
    return { id, url: "_blob/" + encodeURIComponent(id), sizeBytes: blob.size, contentType: type };
  },
  async delete(id) { await sb.storage.from(BUCKET).remove([id]); },
  async list() { const { data } = await sb.storage.from(BUCKET).list(ORG, { limit: 1000 }); return { assets: (data || []).map((f) => ({ id: f.name })), usage: {} }; },
};

/* ---------- nedladdning ---------- */
const downloads = {
  async save({ filename, data }) {
    const b = data instanceof Blob ? data : new Blob([data]);
    const u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = filename || "fil"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  },
};

/* ---------- mail (Gmail via Googleskript, Outlook via Microsoft) ---------- */
async function mailCfg() { const s = await db.doc("meta/mail").get(); return s.exists ? s.data() : {}; }
async function gmail(body) {
  const cfg = await mailCfg();
  if (!cfg.gmailUrl) throw { code: "server_not_connected", message: "Gmailskriptet är inte inställt" };
  const { data } = await sb.auth.getSession();
  const t = data.session && data.session.access_token;
  const r = await fetch(cfg.gmailUrl, { method: "POST", body: JSON.stringify({ ...body, t }) });
  if (!r.ok) throw { code: "server_unavailable", message: "Gmail svarade " + r.status };
  const j = await r.json();
  if (j.error) throw { code: j.error === "forbidden" ? "needs_reauth" : "tool_error", message: j.error };
  return j;
}
/* Outlook: Microsoft-inloggning (MSAL) och Microsoft Graph, bara läsning av mail */
let msal = null, msAcct = null;
async function msToken(scopes) {
  scopes = scopes || ["Mail.Read"];
  const cfg = await mailCfg();
  if (!cfg.msClientId) throw { code: "server_not_connected", message: "Outlook är inte inkopplat än" };
  if (!msal) {
    const M = await import("https://esm.sh/@azure/msal-browser@3.27.0");
    msal = new M.PublicClientApplication({ auth: { clientId: cfg.msClientId, authority: "https://login.microsoftonline.com/" + (cfg.msTenant || "organizations"), redirectUri: location.origin + location.pathname }, cache: { cacheLocation: "localStorage" } });
    await msal.initialize();
    msAcct = msal.getAllAccounts()[0] || null;
  }
  const req = { scopes, account: msAcct || undefined };
  try { if (msAcct) return (await msal.acquireTokenSilent(req)).accessToken; } catch (_) {}
  if (window.hgMsNoPopup) throw { code: "needs_reauth", message: "Outlook kräver inloggning" };
  const r = await msal.acquireTokenPopup({ scopes: [...new Set(["Mail.Read", "Files.Read.All", ...scopes])], loginHint: "calle@landsbergs.se" });
  msAcct = r.account; return r.accessToken;
}
async function graph(path) {
  const t = await msToken();
  const r = await fetch("https://graph.microsoft.com/v1.0" + path, { headers: { Authorization: "Bearer " + t } });
  if (r.status === 401 || r.status === 403) throw { code: "needs_reauth", message: "Microsoft nekade åtkomst" };
  if (!r.ok) throw { code: "tool_error", message: "Outlook svarade " + r.status };
  return r.json();
}
/* OneDrive och SharePoint: sök filer och hämta innehåll (bara läsning) */
async function msFiles(path, opts) {
  const t = await msToken(["Files.Read.All"]);
  const r = await fetch("https://graph.microsoft.com/v1.0" + path, { ...(opts || {}), headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" } });
  if (r.status === 401 || r.status === 403) throw { code: "needs_reauth", message: "Microsoft nekade åtkomst till filer" };
  if (!r.ok) throw { code: "tool_error", message: "OneDrive svarade " + r.status };
  return r;
}
window.hgOneDriveSearch = async (terms, after, before, max) => {
  const q = [(terms && terms.length ? "(" + terms.map((t) => '"' + String(t).replace(/"/g, "") + '"').join(" OR ") + ")" : "*"), after ? "LastModifiedTime>=" + after : "", before ? "LastModifiedTime<" + before : ""].filter(Boolean).join(" AND ");
  const r = await msFiles("/search/query", { method: "POST", body: JSON.stringify({ requests: [{ entityTypes: ["driveItem"], query: { queryString: q }, from: 0, size: Math.min(max || 25, 50) }] }) });
  const j = await r.json();
  const hits = ((((j.value || [])[0] || {}).hitsContainers || [])[0] || {}).hits || [];
  return hits.map((h) => h.resource || {}).filter((x) => x.id && !x.folder).map((x) => ({ id: x.id, driveId: (x.parentReference || {}).driveId || "", name: x.name || "", url: x.webUrl || "", date: String(x.createdDateTime || x.lastModifiedDateTime || "").slice(0, 10), folder: ((x.parentReference || {}).path || "").split("/").pop() || "OneDrive" }));
};
window.hgOneDriveFile = async (driveId, id) => (await msFiles("/drives/" + encodeURIComponent(driveId) + "/items/" + encodeURIComponent(id) + "/content")).blob();
const kql = (s) => String(s || "").replace(/"/g, "");
window.hgOutlook = async (tool, input) => {
  if (tool === "outlook_email_search") {
    if (input.offset) return { payload: [] };
    const parts = [];
    if (input.afterDateTime) parts.push("received>=" + String(input.afterDateTime).slice(0, 10));
    if (input.beforeDateTime) parts.push("received<" + String(input.beforeDateTime).slice(0, 10));
    if (input.query && input.query !== "*") parts.push("(" + kql(input.query) + ")");
    const q = encodeURIComponent('"' + parts.join(" AND ") + '"');
    const j = await graph(`/me/messages?$search=${q}&$top=50&$select=id,subject,from,receivedDateTime,bodyPreview,webLink,internetMessageId,hasAttachments`);
    return { payload: (j.value || []).map((m) => ({ id: m.id, uri: "graph:msg:" + m.id, subject: m.subject, sender: m.from && m.from.emailAddress && m.from.emailAddress.address, senderName: m.from && m.from.emailAddress && m.from.emailAddress.name, summary: m.bodyPreview, receivedDateTime: m.receivedDateTime, webLink: m.webLink, internetMessageId: m.internetMessageId })) };
  }
  if (tool === "read_resource") {
    const u = String(input.uri || "");
    if (u.startsWith("graph:msg:")) {
      const id = encodeURIComponent(u.slice(10));
      const m = await graph(`/me/messages/${id}?$select=id,subject,body,bodyPreview,from,receivedDateTime,hasAttachments`);
      const a = m.hasAttachments ? await graph(`/me/messages/${id}/attachments?$select=id,name,contentType,size,isInline`) : { value: [] };
      return { payload: { id: m.id, subject: m.subject, body: m.body, bodyPreview: m.bodyPreview, attachments: (a.value || []).map((x) => ({ uri: "graph:att:" + m.id + ":" + x.id, name: x.name, contentType: x.contentType, size: x.size, isInline: x.isInline })) } };
    }
    if (u.startsWith("graph:att:")) {
      const rest = u.slice(10), i = rest.indexOf(":");
      const x = await graph(`/me/messages/${encodeURIComponent(rest.slice(0, i))}/attachments/${encodeURIComponent(rest.slice(i + 1))}`);
      return { content: [{ type: "resource", resource: { blob: x.contentBytes || "", mimeType: x.contentType || "" } }] };
    }
    throw { code: "tool_error", message: "Det här mailet kom från Claudeversionen och kan inte öppnas här" };
  }
  throw { code: "tool_error", message: "okänt Outlookanrop" };
};

const mcp = {
  async callTool(server, tool, input) {
    if (server === "Gmail") {
      if (tool === "search_threads") return { payload: await gmail({ a: "search", q: input.query || "", max: input.pageSize || 50 }) };
      if (tool === "get_thread") return { payload: await gmail({ a: "thread", id: input.threadId }) };
      if (tool === "get_message") return { payload: await gmail({ a: "raw", id: input.messageId }) };
    }
    if (server === "Microsoft 365" && window.hgOutlook) return window.hgOutlook(tool, input);
    throw { code: "server_not_connected", message: server + " är inte inkopplat än" };
  },
};

/* ---------- start ---------- */
window.hgGas = gmail;
window.hgSignOut = async () => { await sb.auth.signOut(); location.reload(); };
(async () => {
  await swReady();
  const session = await ensureLogin();
  await putToken(session.access_token);
  await pickOrg();
  const api = { db, assets, downloads, mcp };
  mailCfg().then((c) => { window.hgOutlookOn = !!c.msClientId; window.hgMailOn = !!c.gmailUrl; if (window.hgRerender) window.hgRerender(); }).catch(() => {});
  window.__hgResolve({ use: async (n) => (window.hgExtra && window.hgExtra[n]) || api[n] || null });
})();
