/* Hustle Tracker — all app logic. No frameworks, no network except
 * Gumroad license checks and (Pro, opt-in) the user's own AI provider. */
(function () {
  "use strict";
  var C = window.HT_CONFIG;
  var KEY = "ht:v1";
  var DAY = 86400000;

  /* ---------- Icons (inline SVG, currentColor) ---------- */
  function svg(p, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + p + "</svg>"; }
  var I = {
    home: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>'),
    log: svg('<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    stock: svg('<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    more: svg('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    sale: svg('<path d="M12 2v20M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.8 7 7s2.2 3 5 3.5 5 1.6 5 4-2.2 3.5-5 3.5-5-1.1-5-3"/>'),
    cart: svg('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17" cy="20.5" r="1.3"/>'),
    cup: svg('<path d="M5 8h12v6a6 6 0 0 1-12 0V8Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5c0 1.5 1 1.5 1 3M12 2.5c0 1.5 1 1.5 1 3"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3 8 3.8 8.3 8 12 8Zm0 0s1.5-5 4-4.2S15.7 8 12 8Z"/>'),
    people: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'),
    target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>'),
    chart: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>'),
    calc: svg('<rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'),
    download: svg('<path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
    shield: svg('<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>'),
    palette: svg('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-1.3-1-1.6-1-2.7 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>'),
    key: svg('<circle cx="7.5" cy="15.5" r="4"/><path d="m10.5 12.5 9-9M16 7l3 3M14 9l2 2"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>'),
    alert: svg('<path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', ' stroke-width="2.5"'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', ' stroke-width="2.5"'),
    chev: svg('<path d="m9 6 6 6-6 6"/>'),
    down: svg('<path d="m6 9 6 6 6-6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    spark: svg('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>'),
    send: svg('<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>'),
    broom: svg('<path d="M19 3 11 11M7 13l4 4M3.5 21c1-4 2.5-7 5.5-8.5l2.5 2.5C10 18 7 19.5 3.5 21Z"/>'),
    tag: svg('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.5"/>'),
    upload: svg('<path d="M12 21V9m0 0-4.5 4.5M12 9l4.5 4.5M4 7V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2"/>'),
    note: svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
    pin: svg('<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6Z"/><path d="M12 15v6"/>'),
    back: svg('<path d="m15 6-6 6 6 6"/>'),
    bold: svg('<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>', ' stroke-width="2.4"'),
    italic: svg('<path d="M14 5h-4M14 19h-4M14.5 5l-5 14"/>'),
    heading: svg('<path d="M6 5v14M18 5v14M6 12h12"/>', ' stroke-width="2.4"'),
    bullets: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
    checks: svg('<rect x="3" y="4" width="6" height="6" rx="1.5"/><path d="m4.5 7 1.2 1.2L8 5.8M12 7h9M12 17h9"/><rect x="3" y="14" width="6" height="6" rx="1.5"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')
  };

  /* ---------- State ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function defaults() {
    return {
      v: 1, onboarded: false, currency: "$", theme: "system", accent: "emerald",
      activeHustle: null, hustles: [], entries: [], goal: null, notes: [],
      license: null, demo: { on: false, tier: "pro", aiMock: false },
      ai: { provider: "gemini", keys: {}, models: {}, chat: [], notesMode: "picked" }
    };
  }
  var S;
  /* ---------- Account + encryption + sync ----------
   * Everything is encrypted on the device with AES-256-GCM. The key comes from
   * the user's password (PBKDF2-SHA256, random salt) and never leaves memory.
   * An encrypted copy is synced to Hustle Tracker's Supabase server so the user
   * can log in on any device. The server only ever sees: the username, a separate
   * login proof (PBKDF2 of the password with a different salt, bcrypt-hashed on
   * the server), the public salt, and the encrypted blob. It can't decrypt it.
   * "Plain" mode (no login, unencrypted, no sync) is used only for ?demo= previews/tests. */
  var VKEY = "ht:vault", PKEY = "ht:prefs", LKEY = "ht:lastuser", ITER = 310000, AUTH_ITER = 100000;
  var plain = /[?&]demo=/.test(location.search) || sessionStorage.getItem("ht:plain") === "1";
  if (plain) sessionStorage.setItem("ht:plain", "1");
  function freshV() { return { key: null, name: "", user: null, auth: null, srv: false, ver: 0, dirty: false, base: null, baseRec: null, queue: Promise.resolve(), st: { s: "synced", at: 0, msg: "" } }; }
  var V = freshV();
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64(u8) { var s = ""; u8 = new Uint8Array(u8); for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function same(x, y) { return JSON.stringify(x) === JSON.stringify(y); }
  function normUser(u) { return String(u || "").trim().toLowerCase(); }
  function validUser(u) { return /^[a-z0-9_.-]{3,24}$/.test(u); }
  function vault() { try { return JSON.parse(localStorage.getItem(VKEY) || "null"); } catch (e) { return null; } }
  function deriveKey(pw, salt, iter) {
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  // Login proof sent to the server: a DIFFERENT derivation, so the server can never compute the encryption key.
  function deriveAuth(pw, user) {
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("ht-auth:" + user), iterations: AUTH_ITER, hash: "SHA-256" }, k, 256);
    }).then(hex);
  }
  function encObj(key, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, enc.encode(JSON.stringify(obj))).then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; });
  }
  function decObj(key, iv, ct) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(ct)).then(function (pt) { return JSON.parse(dec.decode(pt)); }); }
  function writeVault(snap) {
    return encObj(V.key, snap).then(function (e) {
      var rec = { v: 2, name: V.name, user: V.user, salt: b64(V.salt), iter: V.iter, iv: e.iv, ct: e.ct, srv: !!V.srv, ver: V.ver || 0, dirty: !!V.dirty };
      if (V.baseRec) { rec.biv = V.baseRec.iv; rec.bct = V.baseRec.ct; }
      localStorage.setItem(VKEY, JSON.stringify(rec));
    });
  }
  function persist() { var snap = clone(S); V.queue = V.queue.then(function () { return writeVault(snap); }).catch(function () { toast("Couldn't save — your phone storage may be full."); }); return V.queue; }
  function setBase(obj) { V.base = obj; return encObj(V.key, obj).then(function (e) { V.baseRec = e; }); }
  function openVault(pw) {
    var vt = vault(); if (!vt) return Promise.reject(new Error("none"));
    var salt = unb64(vt.salt);
    return deriveKey(pw, salt, vt.iter).then(function (key) {
      return decObj(key, vt.iv, vt.ct).then(function (data) {
        var r = { key: key, salt: salt, iter: vt.iter, data: data, base: null };
        if (!vt.biv) return r;
        return decObj(key, vt.biv, vt.bct).then(function (b) { r.base = b; return r; }, function () { return r; });
      });
    });
  }
  function normalize(obj) {
    S = Object.assign(defaults(), obj || {});
    S.ai = Object.assign(defaults().ai, S.ai || {});
    S.demo = Object.assign(defaults().demo, S.demo || {});
    if (!Array.isArray(S.notes)) S.notes = [];
  }
  function locked() { return !plain && !V.key; }
  function load() {
    if (plain) { try { normalize(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { normalize({}); } return; }
    normalize({});
    var vt = vault(); V.name = vt ? vt.name : "";
  }
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify({ theme: S.theme, accent: S.accent })); } catch (e) {} }
  function save() {
    if (plain) {
      try { localStorage.setItem(KEY, JSON.stringify(S)); }
      catch (e) { toast("Couldn't save — your phone storage may be full."); }
      return;
    }
    if (!V.key) return;
    savePrefs();
    if (V.srv) V.dirty = true;
    persist();
    schedulePush();
  }

  /* ---------- Server (Supabase RPC) ---------- */
  function rpc(fn, args) {
    if (!C.SUPABASE_URL) return Promise.reject(new Error("offline"));
    var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(C.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/rpc/" + fn, {
      method: "POST", headers: { apikey: C.SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify(args), signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) { var er = new Error("offline"); er.http = r.status; throw er; }
      return r.json();
    }, function () { if (t) clearTimeout(t); throw new Error("offline"); });
  }
  // What goes to the server: the AI key and demo settings stay on this device only.
  function serverForm(s) { var c = clone(s); c.ai = Object.assign({}, c.ai || {}, { keys: {} }); c.demo = defaults().demo; delete c.comp; return c; }
  function keepLocal(merged, local) { merged = clone(merged); merged.ai = Object.assign({}, merged.ai || {}, { keys: (local && local.ai && local.ai.keys) || {} }); merged.demo = (local && local.demo) || defaults().demo; if (local && local.comp) merged.comp = local.comp; else delete merged.comp; return merged; }
  // 3-way merge: base = last copy both sides agreed on.
  function stampOf(x) { return (x && (x.updated || x.ts || x.at || x.created)) || 0; }
  function mergeList(b, l, r) {
    b = b || []; l = l || []; r = r || [];
    var hasIds = l.concat(r).some(function (x) { return x && typeof x === "object" && x.id != null; });
    if (!hasIds) return same(l, b) ? r : l;
    function map(arr) { var m = {}; arr.forEach(function (x) { if (x && x.id != null) m[x.id] = x; }); return m; }
    var bm = map(b), lm = map(l), rm = map(r), out = [], seen = {};
    function pick(id) {
      var bi = bm[id], li = lm[id], ri = rm[id];
      if (bi && (!li || !ri)) return null;           // deleted on one side
      if (li && !ri) return li; if (ri && !li) return ri; // added on one side
      if (same(li, ri)) return li;
      if (bi && same(li, bi)) return ri;
      if (bi && same(ri, bi)) return li;
      var win = stampOf(ri) > stampOf(li) ? ri : li;    // both changed: newer wins, ties -> this device
      if (Array.isArray(li.products) || Array.isArray(ri.products)) { win = clone(win); win.products = mergeList(bi && bi.products, li.products, ri.products); }
      return win;
    }
    l.concat(r).forEach(function (x) { if (!x || x.id == null || seen[x.id]) return; seen[x.id] = 1; var p = pick(x.id); if (p) out.push(p); });
    return out;
  }
  function mergeState(b, l, r) {
    b = b || {}; var out = {}, keys = {};
    Object.keys(l || {}).concat(Object.keys(r || {})).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      if (Array.isArray(l[k]) || Array.isArray(r[k])) out[k] = mergeList(b[k], l[k], r[k]);
      else out[k] = same(l[k], b[k]) ? (k in r ? r[k] : l[k]) : (k in l ? l[k] : r[k]);
    });
    return out;
  }
  // v1.4: the server can grant a complimentary plan. Field absent = server not migrated: leave as is.
  function takeComp(res) {
    if (!res || !Object.prototype.hasOwnProperty.call(res, "comp")) return;
    var c = res.comp === "pro" || res.comp === "plus" ? res.comp : null;
    if ((S.comp || null) === c) return;
    S.comp = c; persist(); if (!document.getElementById("sheet-root")) render();
  }
  function setStatus(s, msg) { V.st = { s: s, at: Date.now(), msg: msg || "" }; if (UI.tab === "more" && !locked() && !document.getElementById("sheet-root")) render(); }
  function syncText() {
    var st = V.st;
    if (!V.srv) return "Not saved online yet — tap to finish";
    if (st.s === "pending") return "Saving…";
    if (st.s === "offline") return "Offline — will sync later";
    if (st.s === "error") return esc(st.msg || "Couldn't sync — tap to try again");
    var sec = (Date.now() - (st.at || Date.now())) / 1000;
    return "Synced · " + (sec < 60 ? "just now" : sec < 3600 ? Math.round(sec / 60) + " min ago" : Math.round(sec / 3600) + " h ago");
  }
  function schedulePush() { if (plain || !V.srv) return; clearTimeout(V.pt); V.st.s = "pending"; V.pt = setTimeout(syncNow, 1200); }
  function applyRemote(remote, version) {
    var local = S, merged = V.dirty ? mergeState(V.base ? V.base : {}, serverForm(local), remote) : remote;
    merged = keepLocal(merged, local);
    V.ver = version;
    return setBase(remote).then(function () {
      normalize(merged);
      if (S.activeHustle && !S.hustles.some(function (h) { return h.id === S.activeHustle; })) S.activeHustle = S.hustles[0] ? S.hustles[0].id : null;
      persist();
      if (!UI.noteId) render();
    });
  }
  function syncErr(err) {
    if (err === "bad_login") setStatus("error", "Your password was changed on another device. Log out and log in again.");
    else if (err === "locked") setStatus("error", "Too many wrong tries. Sync will try again in 15 minutes.");
    else if (err === "too_big") setStatus("error", "Your data is too big to sync. Delete some old notes.");
    else setStatus("error");
  }
  function doSync() {
    if (!navigator.onLine) { setStatus("offline"); return Promise.resolve(); }
    if (!V.dirty) {
      return rpc("ht_get", { p_user: V.user, p_auth: V.auth }).then(function (g) {
        if (!g || !g.ok) return syncErr(g && g.error);
        var p = g.version > V.ver ? decObj(V.key, g.iv, g.ct).then(function (remote) { return applyRemote(remote, g.version); }) : Promise.resolve();
        return p.then(function () { takeComp(g); if (V.dirty) return doSync(); setStatus("synced"); });
      });
    }
    var snap = serverForm(S);
    return encObj(V.key, snap).then(function (e) { return rpc("ht_put", { p_user: V.user, p_auth: V.auth, p_iv: e.iv, p_ct: e.ct, p_version: V.ver }); }).then(function (res) {
      if (res && res.ok) {
        V.ver = res.version; takeComp(res);
        if (same(serverForm(S), snap)) V.dirty = false;
        return setBase(snap).then(function () { persist(); if (V.dirty) return doSync(); setStatus("synced"); });
      }
      if (res && res.error === "conflict") return decObj(V.key, res.iv, res.ct).then(function (remote) { return applyRemote(remote, res.version); }).then(doSync);
      syncErr(res && res.error);
    });
  }
  function syncNow() {
    if (plain || !V.key || !V.srv) return Promise.resolve();
    clearTimeout(V.pt);
    if (V.syncing) { V.again = true; return V.syncing; }
    V.syncing = doSync().catch(function () { setStatus(navigator.onLine ? "error" : "offline"); }).then(function () {
      V.syncing = null; if (V.again) { V.again = false; return syncNow(); }
    });
    return V.syncing;
  }
  var lastPull = 0;
  function pullSoon() { if (plain || !V.srv || !V.key || UI.noteId) return; if (Date.now() - lastPull < 5000) return; lastPull = Date.now(); syncNow(); }
  var UI = { tab: "home", period: "today", chart: "week", onbStep: 0, coachBusy: false, proposal: null, yearly: true };

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function money(n, signed) {
    n = r2(n); var s = S.currency + Math.abs(n).toFixed(2);
    if (n < 0) return "-" + s; if (signed && n > 0) return "+" + s; return s;
  }
  function num(v) { var n = parseFloat(String(v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : 0; }
  function int(v) { var n = parseInt(v, 10); return isFinite(n) ? n : 0; }
  function startOfDay(t) { var d = new Date(t || Date.now()); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function startOfWeek() { var d = new Date(startOfDay()); var dow = (d.getDay() + 6) % 7; return d.getTime() - dow * DAY; }
  function when(ts) {
    var d = new Date(ts), today = startOfDay();
    var time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (ts >= today) return "Today, " + time;
    if (ts >= today - DAY) return "Yesterday, " + time;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + ", " + time;
  }
  function buzz() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }
  function hustle() { return S.hustles.find(function (h) { return h.id === S.activeHustle; }) || S.hustles[0]; }
  function product(id) { for (var i = 0; i < S.hustles.length; i++) { var p = S.hustles[i].products.find(function (x) { return x.id === id; }); if (p) return p; } return null; }
  function entriesOf(h) { return S.entries.filter(function (e) { return e.hustleId === h.id; }); }
  function pName(id) { var p = product(id); return p ? p.name : (id ? "Removed item" : "General"); }

  /* ---------- Tiers ---------- */
  var RANK = { free: 0, plus: 1, pro: 2 };
  var NEED = { charts: "plus", ious: "plus", goal: "plus", lowstock: "plus", csv: "plus", multi: "plus", insights: "pro", helper: "pro", backup: "pro", themes: "pro", ai: "pro", notes: "plus", noteai: "pro" };
  function compTier() { return !plain && (S.comp === "pro" || S.comp === "plus") ? S.comp : null; }
  function licenseTier() {
    var c = compTier(), lt = gumroadTier();
    return c && RANK[c] >= RANK[lt] ? c : lt;
  }
  function isComp() { return !S.demo.on && !!compTier() && RANK[compTier()] >= RANK[gumroadTier()]; }
  function gumroadTier() {
    var L = S.license; if (!L || !L.valid) return "free";
    if (Date.now() - (L.lastOkAt || 0) > C.OFFLINE_GRACE_DAYS * DAY) return "free";
    return L.tier || "plus";
  }
  function tier() { return S.demo.on ? S.demo.tier : licenseTier(); }
  function has(f) { return RANK[tier()] >= RANK[NEED[f] || "free"]; }
  function tierLabel(t) { return { free: "Free", plus: "Plus", pro: "Pro" }[t]; }
  function lockPill(f) { return '<span class="lock">' + I.lock + tierLabel(NEED[f]) + "</span>"; }

  /* ---------- Math ---------- */
  function isMoneyIn(e) { return e.type === "sale" && e.status !== "owed"; }
  function stats(h, from) {
    var es = entriesOf(h).filter(function (e) { return !from || e.ts >= from; });
    var inn = 0, out = 0, sold = 0;
    es.forEach(function (e) {
      if (isMoneyIn(e)) inn += e.amount;
      if (e.type === "expense") out += e.amount;
      if (e.type === "sale") sold += e.qty;
    });
    return { inn: r2(inn), out: r2(out), profit: r2(inn - out), sold: sold };
  }
  function stockOf(p) {
    var es = S.entries.filter(function (e) { return e.productId === p.id; });
    var restock = 0, gone = 0, tracked = p.initial != null;
    es.forEach(function (e) {
      if (e.type === "expense" && e.qty) { restock += e.qty; tracked = true; }
      if ((e.type === "sale" && e.status !== "prepaid") || e.type === "used" || e.type === "gift") gone += e.qty;
    });
    if (!tracked) return null;
    return (p.initial || 0) + restock - gone;
  }
  function itemsLeft(h) {
    var any = false, t = 0;
    h.products.forEach(function (p) { var s = stockOf(p); if (s != null) { any = true; t += s; } });
    return any ? t : null;
  }
  function breakEven(h) {
    var st = stats(h); if (st.profit >= 0) return 0;
    var p = h.products[0]; if (!p || !p.price) return null;
    return Math.ceil(-st.profit / p.price);
  }
  function owed(h) { return entriesOf(h).filter(function (e) { return e.status === "owed"; }); }
  function prepaid(h) { return entriesOf(h).filter(function (e) { return e.status === "prepaid"; }); }
  function lowStock(h) { return h.products.filter(function (p) { var s = stockOf(p); return s != null && s <= (p.lowAt == null ? 3 : p.lowAt); }); }
  function allProfit() { return r2(S.hustles.reduce(function (a, h) { return a + stats(h).profit; }, 0)); }
  function productStats(h) {
    return h.products.map(function (p) {
      var es = S.entries.filter(function (e) { return e.productId === p.id; });
      var sold = 0, rev = 0, cost = 0;
      es.forEach(function (e) { if (e.type === "sale") { sold += e.qty; if (e.status !== "owed") rev += e.amount; } if (e.type === "expense") cost += e.amount; });
      return { p: p, sold: sold, rev: r2(rev), cost: r2(cost), profit: r2(rev - cost) };
    }).sort(function (a, b) { return b.sold - a.sold; });
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, undoFn) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = "<span>" + esc(msg) + "</span>" + (undoFn ? '<button type="button">Undo</button>' : "");
    document.body.appendChild(t);
    if (undoFn) t.querySelector("button").onclick = function () { undoFn(); t.remove(); };
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 4200);
  }

  /* ---------- Sheets ---------- */
  function openSheet(html, full, cls) {
    closeSheet(true);
    var root = document.createElement("div"); root.id = "sheet-root";
    root.innerHTML = '<div class="scrim" data-act="close"></div><div class="sheet' + (full ? " full" : "") + (cls ? " " + cls : "") + '" role="dialog" aria-modal="true">' + (full ? "" : '<div class="grabber"></div>') + html + "</div>";
    document.body.appendChild(root);
    var f = root.querySelector("[autofocus]"); if (f) setTimeout(function () { f.focus(); }, 280);
  }
  function closeSheet(silent) { if (UI.noteId) flushNote(true); var r = document.getElementById("sheet-root"), wasNotes = r && r.querySelector(".notes2"); if (r) r.remove(); if (!silent) UI.proposal = null; if (wasNotes && !silent && !locked()) render(); }
  function sheetVal(name) { var el = document.querySelector('#sheet-root [name="' + name + '"]'); return el ? el.value : ""; }
  function head(title, lead) { return '<div class="sheet-head"><h3>' + esc(title) + '</h3><button class="icon-btn" data-act="close" aria-label="Close">' + I.close + "</button></div>" + (lead ? '<p class="lead">' + lead + "</p>" : ""); }
  function moneyField(name, label, val, help) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><div class="money"><span>' + esc(S.currency) + '</span><input id="f-' + name + '" name="' + name + '" inputmode="decimal" value="' + esc(val) + '" placeholder="0.00"></div>' + (help ? '<p class="help">' + help + "</p>" : "") + "</div>"; }
  function textField(name, label, val, ph, extra) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" value="' + esc(val) + '" placeholder="' + esc(ph || "") + '" ' + (extra || "") + "></div>"; }
  function qtyField(name, label, val) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><div class="qty"><button type="button" data-act="step" data-t="' + name + '" data-d="-1" aria-label="Less">−</button><input id="f-' + name + '" name="' + name + '" inputmode="numeric" value="' + esc(val) + '"><button type="button" data-act="step" data-t="' + name + '" data-d="1" aria-label="More">+</button></div></div>'; }
  function chips(name, opts, val) { return '<div class="chips" data-chips="' + name + '">' + opts.map(function (o) { return '<button type="button" class="chip" data-act="chip" data-name="' + name + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (o[0] === val) + '">' + esc(o[1]) + "</button>"; }).join("") + '</div><input type="hidden" name="' + name + '" value="' + esc(val) + '">'; }
  function productPicker(h, sel, allowGeneral) {
    var opts = h.products.map(function (p) { return [p.id, p.name]; });
    if (allowGeneral) opts.push(["", "Other / supplies"]);
    if (opts.length <= 1 && !allowGeneral) return '<input type="hidden" name="product" value="' + esc(sel || (h.products[0] || {}).id || "") + '">';
    return '<div class="field"><label>Item</label>' + chips("product", opts, sel == null ? opts[0][0] : sel) + "</div>";
  }

  /* ---------- Theme ---------- */
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    var m = S.theme !== "system" ? S.theme : (mq.matches ? "dark" : "light");
    document.documentElement.dataset.mode = m;
    var a = has("themes") ? S.accent : "emerald";
    if (a && a !== "emerald") document.documentElement.dataset.accent = a; else delete document.documentElement.dataset.accent;
  }
  if (mq.addEventListener) mq.addEventListener("change", applyTheme);

  /* ---------- Render ---------- */
  var app = document.getElementById("app");
  function render() {
    applyTheme();
    if (locked()) { app.innerHTML = authScreen(); return; }
    if (V.needClaim && !plain) { app.innerHTML = claimScreen(); return; }
    if (!S.hustles.length && (!S.skipped || UI.onbStep === 1)) { app.innerHTML = onboarding(); return; }
    var body = !S.hustles.length && UI.tab !== "more" ? noHustleScreen(UI.tab) : { home: homeScreen, log: logScreen, stock: stockScreen, more: moreScreen }[UI.tab]();
    app.innerHTML = body + tabbar();
  }
  var wq = window.matchMedia("(min-width: 900px)");
  function wide() { return wq.matches; }
  function tabbar() {
    var tabs = [["home", "Home", I.home], ["log", "Log", I.log], ["stock", "Stock", I.stock], ["notes", "Notes", I.note], ["more", "More", I.more]];
    var notesOpen = !!document.getElementById("notes-list");
    return '<nav class="tabbar" aria-label="Main"><div class="nav-brand desk-only">' + logo() + "<b>Hustle Tracker</b></div>" + tabs.map(function (t) {
      if (t[0] === "notes") return '<button class="desk-only" data-act="notes"' + (notesOpen ? ' aria-current="page"' : "") + ">" + t[2] + "<span>" + t[1] + '</span><kbd class="kb">Ctrl K</kbd></button>';
      return '<button data-act="tab" data-tab="' + t[0] + '"' + (UI.tab === t[0] ? ' aria-current="page"' : "") + ">" + t[2] + "<span>" + t[1] + "</span></button>";
    }).join("") + '<div class="nav-foot desk-only">' + (plain ? "" : '<div class="who">' + esc(V.user || V.name || "") + "</div>") + '<div class="tierline">' + tierLabel(tier()) + (isComp() ? " · complimentary" : "") + "</div></div></nav>";
  }
  function demoPill() { return S.demo.on ? '<span class="pill demo">DEMO · ' + tierLabel(S.demo.tier) + "</span>" : (tier() !== "free" ? '<span class="pill"' + (isComp() ? ' title="Complimentary"' : "") + ">" + tierLabel(tier()) + "</span>" : ""); }

  /* Onboarding */
  function logo() { var l = document.querySelector('link[rel="icon"]'); return '<img class="logo" src="' + (l ? l.getAttribute("href") : "") + '" alt="">'; }
  function pwField(name, label, ac) { return '<div class="field"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" type="password" autocomplete="' + ac + '" autocapitalize="off" spellcheck="false"></div>'; }
  function lockLine(t) { return '<p class="fine">' + I.lock.replace("<svg", '<svg style="width:14px;height:14px;vertical-align:-2px"') + " " + t + "</p>"; }
  var USER_ATTRS = 'autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="24"';
  function authScreen() {
    var vt = vault(), last = localStorage.getItem(LKEY) || "";
    var mode = UI.authMode || (vt || last ? "login" : "create");
    if (mode === "login") {
      var pre = vt ? (vt.user || vt.name || "") : last;
      return '<div class="onb auth">' + logo() + "<h1>" + (pre ? "Welcome back" : "Log in") + "</h1><p>Log in to open your hustles on any device.</p>" +
        textField("a-name", "Username", pre, "e.g. sunnyseller22", USER_ATTRS) +
        pwField("a-pw", "Password", "current-password") +
        '<button class="btn btn-primary btn-block" data-act="auth-login" id="auth-go">Log in</button>' +
        '<button class="link btn-block" data-act="auth-forgot" style="margin-top:10px">Forgot password?</button>' +
        '<button class="link btn-block" data-act="auth-mode" data-m="create" style="margin-top:6px">New here? Create an account</button>' +
        '<div class="spacer"></div>' + lockLine("Encrypted on your device before it's saved") + "</div>";
    }
    return '<div class="onb auth">' + logo() + '<h1>Create your account</h1><p>Track sales, stock and profit for your side hustle.</p>' +
      textField("a-name", "Username", "", "e.g. sunnyseller22", USER_ATTRS) +
      pwField("a-pw", "Password", "new-password") + pwField("a-pw2", "Confirm password", "new-password") +
      '<p class="help" style="margin:-4px 2px 14px">At least 6 characters. Everything is encrypted with this password before it leaves your device, so nobody else can read it — not even us. That also means we can\'t reset it, so don\'t forget it.</p>' +
      '<button class="btn btn-primary btn-block" data-act="auth-create" id="auth-go">Create account</button>' +
      '<button class="link btn-block" data-act="auth-mode" data-m="login" style="margin-top:10px">Already have an account? Log in</button>' +
      '<div class="spacer"></div>' + lockLine("AES-256 encryption · log in on any device · free to start") + "</div>";
  }
  function claimScreen() {
    return '<div class="onb auth">' + logo() + "<h1>Pick a username</h1><p>To log in on other devices, your account needs a username." + (V.claimMsg ? " <b>" + esc(V.claimMsg) + "</b>" : "") + "</p>" +
      textField("a-claim", "Username", V.claimTry || "", "e.g. sunnyseller22", USER_ATTRS) +
      '<p class="help" style="margin:-4px 2px 14px">3–24 letters, numbers, _ . or -. Your password stays the same.</p>' +
      '<button class="btn btn-primary btn-block" data-act="claim-save" id="auth-go">Save username</button>' +
      '<button class="link btn-block" data-act="claim-later" style="margin-top:10px">Do this later</button>' +
      '<div class="spacer"></div>' + lockLine("Your data stays encrypted") + "</div>";
  }
  function onboarding() {
    if (UI.onbStep === 0) {
      return '<div class="onb">' + logo() + '<h1>Hi' + (V.name ? " " + esc(V.name) : "") + '!</h1><p>You don\'t have a hustle yet. Make one to start logging sales.</p>' +
        '<div class="list"><div class="row"><div class="ic sale">' + I.sale + '</div><div class="main"><div class="t">Know your real profit</div><div class="s">Money in minus what you spent</div></div></div>' +
        '<div class="row"><div class="ic">' + I.stock + '</div><div class="main"><div class="t">Stock that counts itself</div><div class="s">Every sale updates what\'s left</div></div></div>' +
        '<div class="row"><div class="ic">' + I.shield + '</div><div class="main"><div class="t">Private by design</div><div class="s">Encrypted with your password, kept on your phone</div></div></div></div>' +
        '<div class="spacer"></div><button class="btn btn-primary btn-block" data-act="onb-next">' + I.plus + 'Create a hustle</button>' +
        '<button class="btn btn-plain btn-block" data-act="onb-skip" style="margin-top:10px">Skip for now</button>' +
        (plain ? "" : '<button class="link btn-block" data-act="logout" style="margin-top:6px">Log out</button>') + '</div>';
    }
    return '<div class="onb"><div class="steps"><i class="on"></i><i class="on"></i></div><h1>Create a hustle</h1><p>Just three things. You can change them later.</p>' +
      textField("o-name", "Name your hustle", "", "e.g. Maya's Bracelets", 'autocomplete="off" autofocus') +
      textField("o-item", "What do you sell?", "", "e.g. bracelets, dog walking", 'autocomplete="off"') +
      moneyField("o-price", "Price for one", "", "") +
      '<div class="spacer"></div><button class="btn btn-primary btn-block" data-act="onb-done">Create hustle</button>' +
      '<button class="link btn-block" data-act="onb-back" style="margin-top:6px">Back</button></div>';
  }

  /* Home */
  function homeScreen() {
    var h = hustle(), from = UI.period === "today" ? startOfDay() : UI.period === "week" ? startOfWeek() : 0;
    var st = stats(h, from), all = stats(h), left = itemsLeft(h), be = breakEven(h), p0 = h.products[0];
    var label = { today: "Profit today", week: "Profit this week", all: "Profit all-time" }[UI.period];
    var out = '<main class="screen home"><header class="top"><div><p class="eyebrow">' + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + "</p>" +
      '<button class="hustle-switch" data-act="hustles">' + esc(h.name) + I.down + "</button></div>" + demoPill() + "</header>";
    if (has("lowstock")) lowStock(h).forEach(function (p) { var s = stockOf(p); out += '<div class="banner">' + I.alert + "<span>" + (s <= 0 ? "Out of " + esc(p.name) + "." : "Low on " + esc(p.name) + " — " + s + " left.") + " Time to restock?</span></div>"; });
    out += '<div class="dash"><section class="card hero"><div class="label">' + label + '</div><div class="big num ' + (st.profit < 0 ? "neg" : "") + '" id="hero-num">' + money(st.profit) + "</div>" +
      '<div class="sub">' + st.sold + " sold · " + money(st.inn) + " in · " + money(st.out) + " spent</div>" +
      '<div class="seg" role="group" aria-label="Period">' + [["today", "Today"], ["week", "Week"], ["all", "All-time"]].map(function (x) { return '<button data-act="period" data-v="' + x[0] + '" aria-pressed="' + (UI.period === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></section>";
    out += '<div class="grid2 stats">' +
      stat("Money in", money(all.inn), "all-time") + stat("Money spent", money(all.out), "all-time") +
      stat("Items left", left == null ? "—" : Math.max(0, left), left == null ? '<button class="link" style="min-height:0;padding:0" data-act="tab" data-tab="stock">Set your count</button>' : "in stock") +
      stat("Break even", be === 0 ? "Done" : be == null ? "—" : be + " more", be === 0 ? (all.inn > 0 ? "You're in profit" : "Nothing spent yet") : "sales at " + (p0 ? money(p0.price) : "") ) + "</div>";
    out += '</div><div class="dash-cols"><div class="col-a">';
    // Plus: goal + IOUs + chart
    if (has("goal") && S.goal) {
      var g = S.goal, pr = Math.max(0, allProfit()), pct = Math.min(100, g.target ? pr / g.target * 100 : 0);
      out += '<button class="card" style="width:100%;text-align:left" data-act="goal"><h2>Saving for ' + esc(g.name) + '</h2><div style="display:flex;justify-content:space-between;align-items:baseline"><b class="num" style="font-size:22px">' + money(pr) + '</b><span class="muted num">of ' + money(g.target) + '</span></div><div class="bar goal-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div><p class="muted" style="margin:8px 0 0;font-size:13px">' + (pct >= 100 ? "Goal reached!" : (p0 && p0.price ? Math.ceil((g.target - pr) / p0.price) + " more sales at " + money(p0.price) + " to go" : "")) + "</p></button>";
    }
    if (has("ious")) {
      var ow = owed(h), pp = prepaid(h);
      if (ow.length || pp.length) out += '<button class="card" style="width:100%;text-align:left" data-act="ious"><h2>Who owes me</h2><div style="display:flex;justify-content:space-between"><span>' + ow.length + " owe you <b class=\"num\">" + money(ow.reduce(function (a, e) { return a + e.amount; }, 0)) + "</b></span><span>" + pp.reduce(function (a, e) { return a + e.qty; }, 0) + " prepaid to give</span></div></button>";
    }
    if (has("charts")) out += chartCard(h);
    else out += '<button class="card" style="width:100%;text-align:left" data-act="plans" data-why="charts"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="mt0" style="margin:0">Weekly & monthly charts</h2>' + lockPill("charts") + '</div><p class="muted" style="margin:8px 0 0;font-size:14px">See which days you sell the most, plus savings goals and who owes you.</p></button>';
    if (has("ai")) out += '<button class="card" style="width:100%;text-align:left" data-act="coach"><div style="display:flex;gap:12px;align-items:center"><div class="ic" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent)">' + I.spark + '</div><div><b>AI Coach</b><div class="muted" style="font-size:13px">Weekly summary, price tips and log clean-up</div></div></div></button>';
    // Recent
    var rec = entriesOf(h).slice().sort(function (a, b) { return b.ts - a.ts; }).slice(0, wide() ? 10 : 5);
    out += '</div><div class="col-b"><h2 class="section-title">Recent</h2>' + (rec.length ? '<div class="list">' + rec.map(entryRow).join("") + "</div>" : emptyState(I.sale, "No sales yet", wide() ? "Click “Sold 1” when you make your first sale." : "Tap “Sold 1” below when you make your first sale."));
    out += "</div></div></main>";
    if (p0) out += '<div class="dock"><button class="btn btn-primary" data-act="sold1">' + I.plus + "Sold 1 " + esc(p0.name) + " · " + money(p0.price) + '</button><div class="hint">Different amount? <button class="link" style="min-height:28px;font-size:12px" data-act="sale">Custom sale</button></div></div>';
    return out;
  }
  function stat(k, v, h) { return '<div class="stat"><div class="k">' + k + '</div><div class="v num">' + v + '</div><div class="h">' + h + "</div></div>"; }
  function noHustleScreen(tab) {
    var title = { home: "", log: "Log", stock: "Stock" }[tab] || "";
    var out = '<main class="screen"><header class="top">' + (tab === "home" ? '<div><p class="eyebrow">' + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) + "</p><h1>Hi" + (V.user || V.name ? " " + esc(V.user || V.name) : "") + "!</h1></div>" : "<h1>" + title + "</h1>") + demoPill() + "</header>";
    out += '<div class="card center no-hustle" style="padding:22px"><div class="empty" style="padding:6px 0"><div class="art">' + (tab === "stock" ? I.stock : tab === "log" ? I.log : I.sale) + "</div><b>" +
      (tab === "home" ? "No hustle yet" : "Create a hustle first") + "</b>" +
      (tab === "home" ? "Make a hustle to start logging sales, stock and profit." : tab === "log" ? "Once you have a hustle, your sales and restocks show up here." : "Once you have a hustle, the items you sell and how many are left show up here.") +
      '</div><button class="btn btn-primary btn-block" data-act="make-hustle">' + I.plus + "Create a hustle</button></div>";
    if (tab === "home") out += '<h2 class="section-title">While you\'re here</h2><div class="list"><button class="row" data-act="notes"><div class="ic">' + I.note + '</div><div class="main"><div class="t">Notes</div><div class="s">' + S.notes.length + " note" + (S.notes.length === 1 ? "" : "s") + " · restock lists, ideas, prices</div></div>" + I.chev.replace("<svg", '<svg class="chev"') + "</button></div>";
    return out + "</main>" + "";
  }
  function emptyState(icon, t, s) { return '<div class="card empty"><div class="art">' + icon + "</div><b>" + t + "</b>" + s + "</div>"; }
  function entryRow(e) {
    var map = { sale: [I.sale, "Sold", "sale"], expense: [I.cart, "Spent", ""], used: [I.cup, "Used myself", ""], gift: [I.gift, "Gave away", ""] }[e.type];
    var title = e.type === "expense" ? (e.note || "Restock") + (e.qty ? " · +" + e.qty : "") : map[1] + " " + e.qty + " " + pName(e.productId);
    var sub = when(e.ts) + (e.status === "owed" ? " · owes you" : e.status === "prepaid" ? " · prepaid, not given" : e.type === "sale" && e.pay === "other" ? " · other" : "") + (e.note && e.type !== "expense" ? " · " + e.note : "");
    var amt = e.type === "sale" ? '<span class="amt num ' + (e.status === "owed" ? "muted" : "pos") + '">+' + money(e.amount) + "</span>" : e.type === "expense" ? '<span class="amt num">-' + money(e.amount) + "</span>" : '<span class="amt muted">—</span>';
    return '<button class="row" data-act="entry" data-id="' + e.id + '"><div class="ic ' + map[2] + '">' + map[0] + '</div><div class="main"><div class="t">' + esc(title) + '</div><div class="s">' + esc(sub) + "</div></div>" + amt + "</button>";
  }
  function chartCard(h) {
    var buckets = [], es = entriesOf(h);
    if (UI.chart === "week") {
      for (var i = 6; i >= 0; i--) { var s = startOfDay() - i * DAY; buckets.push({ l: new Date(s).toLocaleDateString([], { weekday: "narrow" }), s: s, e: s + DAY }); }
    } else {
      var d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0);
      for (var j = 5; j >= 0; j--) { var a = new Date(d.getFullYear(), d.getMonth() - j, 1), b = new Date(d.getFullYear(), d.getMonth() - j + 1, 1); buckets.push({ l: a.toLocaleDateString([], { month: "short" }), s: a.getTime(), e: b.getTime() }); }
    }
    buckets.forEach(function (b) { b.v = r2(es.reduce(function (acc, e) { if (e.ts < b.s || e.ts >= b.e) return acc; if (isMoneyIn(e)) return acc + e.amount; if (e.type === "expense") return acc - e.amount; return acc; }, 0)); });
    var max = Math.max(1, Math.max.apply(null, buckets.map(function (b) { return Math.abs(b.v); })));
    var W = 320, H = 150, base = 112, top = 14, bw = W / buckets.length;
    var hasNeg = buckets.some(function (b) { return b.v < 0; }); if (hasNeg) base = 80;
    var scale = (hasNeg ? 62 : base - top) / max;
    var bars = buckets.map(function (b, i) {
      var hgt = Math.max(2, Math.abs(b.v) * scale), x = i * bw + bw * 0.22, w = bw * 0.56, y = b.v >= 0 ? base - hgt : base;
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hgt.toFixed(1) + '" rx="6" fill="' + (b.v < 0 ? "var(--neg)" : "var(--accent)") + '" opacity="' + (b.v === 0 ? 0.25 : 1) + '"><title>' + b.l + ": " + money(b.v) + "</title></rect>" +
        '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(b.l) + "</text>";
    }).join("");
    var total = buckets.reduce(function (a, b) { return a + b.v; }, 0);
    return '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0">Profit ' + (UI.chart === "week" ? "last 7 days" : "last 6 months") + '</h2><b class="num ' + (total < 0 ? "neg" : "pos") + '">' + money(total) + "</b></div>" +
      '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Profit chart"><line x1="0" x2="' + W + '" y1="' + base + '" y2="' + base + '" stroke="var(--border)"/>' + bars + "</svg>" +
      '<div class="seg" style="margin-top:8px">' + [["week", "Week"], ["month", "Month"]].map(function (x) { return '<button data-act="chartmode" data-v="' + x[0] + '" aria-pressed="' + (UI.chart === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></section>";
  }

  /* Log */
  function logScreen() {
    var h = hustle();
    var es = entriesOf(h).slice().sort(function (a, b) { return b.ts - a.ts; });
    var out = '<main class="screen"><header class="top"><h1>Log</h1>' + demoPill() + "</header>" +
      '<div class="tiles">' +
      tile("expense", I.cart, "Restock / expense", "Money you spent") +
      tile("used", I.cup, "Used myself", "Ate or drank one") +
      tile("gift", I.gift, "Gave away / trade", "No money changed hands") +
      tile("iou", I.people, "Owes me / prepaid", has("ious") ? "Track IOUs" : "Plus feature", !has("ious")) + "</div>";
    out += '<h2 class="section-title">History</h2>' + (es.length ? '<div class="list">' + es.slice(0, 200).map(entryRow).join("") + "</div>" : emptyState(I.log, "Nothing logged yet", "Sales, restocks and giveaways show up here."));
    out += '</main><div class="dock"><button class="btn btn-primary" data-act="sale">' + I.sale + "Log a sale</button></div>";
    return out;
  }
  function tile(act, icon, t, s, locked) { return '<button class="tile" data-act="' + (locked ? "plans" : act) + '" data-why="ious"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div class="ic">' + icon + "</div>" + (locked ? lockPill("ious") : "") + "</div><div><b>" + t + "</b><span>" + s + "</span></div></button>"; }

  /* Stock */
  function stockScreen() {
    var h = hustle();
    var out = '<main class="screen"><header class="top"><h1>Stock</h1>' + demoPill() + '</header><div class="pgrid">';
    h.products.forEach(function (p) {
      var s = stockOf(p), low = p.lowAt == null ? 3 : p.lowAt, peak = Math.max(12, s || 0);
      var isLow = s != null && s <= low;
      out += '<section class="card"><div class="product"><div class="meta"><div class="name">' + esc(p.name) + '</div><div class="price num">' + money(p.price) + " each" + (isLow && has("lowstock") ? ' · <b style="color:var(--warn)">Low</b>' : "") + '</div></div><div class="count num">' + (s == null ? "—" : Math.max(0, s)) + "<small>" + (s == null ? "not counted" : s < 0 ? "count off? Edit" : "left") + "</small></div></div>" +
        (s != null ? '<div class="bar' + (isLow ? " low" : "") + '"><i style="width:' + Math.max(0, Math.min(100, s / peak * 100)).toFixed(0) + '%"></i></div>' : "") +
        '<div class="product-actions"><button class="btn btn-tonal" data-act="expense" data-p="' + p.id + '">' + I.plus + "Restock</button><button class=\"btn btn-plain\" data-act=\"product\" data-id=\"" + p.id + '">' + (s == null ? "Set count" : "Edit") + "</button></div></section>";
    });
    out += "</div>";
    var canAdd = has("multi") || h.products.length < C.FREE_LIMITS.products;
    out += '<button class="btn btn-plain btn-block" data-act="' + (canAdd ? "product" : "plans") + '" data-why="multi" style="margin-bottom:8px">' + I.plus + "Add an item" + (canAdd ? "" : " " + lockPill("multi")) + "</button>";
    out += '<h2 class="section-title">Best sellers & profit per item</h2>';
    if (has("insights")) {
      var ps = productStats(h);
      out += '<div class="list">' + ps.map(function (x, i) { return '<div class="row"><div class="ic' + (i === 0 && x.sold ? " sale" : "") + '">' + (i === 0 && x.sold ? I.star : I.tag) + '</div><div class="main"><div class="t">' + esc(x.p.name) + '</div><div class="s">' + x.sold + " sold · " + money(x.rev) + " in · " + money(x.cost) + ' cost</div></div><span class="amt num ' + (x.profit < 0 ? "neg" : "pos") + '">' + money(x.profit, true) + "</span></div>"; }).join("") + "</div>";
      out += '<button class="btn btn-tonal btn-block" data-act="helper">' + I.calc + "Price & break-even helper</button>";
    } else out += '<button class="card" style="width:100%;text-align:left" data-act="plans" data-why="insights"><div style="display:flex;justify-content:space-between;align-items:center"><b>See what makes you the most money</b>' + lockPill("insights") + '</div><p class="muted" style="margin:6px 0 0;font-size:14px">Best sellers, profit per item and a price helper.</p></button>';
    return out + "</main>";
  }

  /* More */
  function moreScreen() {
    var t = tier();
    function row(act, icon, title, sub, f) {
      var locked = f && !has(f);
      return '<button class="row" data-act="' + (locked ? "plans" : act) + '" data-why="' + (f || "") + '"><div class="ic">' + icon + '</div><div class="main"><div class="t">' + title + '</div><div class="s">' + sub + "</div></div>" + (locked ? lockPill(f) : I.chev.replace("<svg", '<svg class="chev"')) + "</button>";
    }
    var out = '<main class="screen"><header class="top"><h1>More</h1>' + demoPill() + "</header>";
    if (t !== "pro") out += '<button class="card hero" style="width:100%;text-align:left;background:var(--accent);color:var(--on-accent)" data-act="plans"><div style="font-size:13px;font-weight:700;opacity:.85">' + (t === "free" ? "HUSTLE PLUS & PRO" : "GO PRO") + '</div><div style="font-size:22px;font-weight:760;margin:4px 0">' + (t === "free" ? "Try " + C.TRIAL_TEXT : "Unlock AI Coach & insights") + '</div><div style="font-size:14px;opacity:.9">Charts, IOUs, savings goals, unlimited hustles & items' + (t === "plus" ? ", AI Coach, backups" : "") + "</div></button>";
    out += '<h2 class="section-title">Tools</h2><div class="list">' +
      row("notes", I.note, "Notes", S.notes.length + " note" + (S.notes.length === 1 ? "" : "s") + " · restock lists, orders, ideas") +
      row("coach", I.spark, "AI Coach", "Bring your own AI — summaries, tips, clean-up", "ai") +
      row("ious", I.people, "Who owes me", "IOUs and prepaid orders", "ious") +
      row("goal", I.target, "Savings goal", S.goal ? "Saving for " + esc(S.goal.name) : "Set something to save for", "goal") +
      row("helper", I.calc, "Price helper", "If I charge X, how many do I sell?", "helper") +
      row("csv", I.download, "Export to spreadsheet", "Download a CSV file", "csv") +
      row("backup", I.upload, "Backup & restore", "Move your data to a new phone", "backup") + "</div>";
    out += '<h2 class="section-title">Account</h2><div class="list">' +
      row("plans", I.star, "Plans", "You're on " + tierLabel(t) + (S.demo.on ? " (demo)" : isComp() ? " · complimentary" : "")) +
      row("license", I.key, "Enter license key", S.license && S.license.valid ? "Active · " + tierLabel(S.license.tier) : "Already subscribed? Unlock here") +
      (plain ? "" : row("sync", I.upload, "Sync", syncText()) +
        row("chpw", I.lock.replace(' stroke-width="2.5"', ""), "Change password", "Signed in as " + esc(V.user || V.name)) +
        row("logout", I.back, "Log out", "Lock the app until you log in again") +
        row("delacct", I.trash, "Delete account", "Remove your account from every device")) + "</div>";
    out += '<h2 class="section-title">Settings</h2><div class="list">' +
      row("appearance", I.palette, "Appearance", { system: "Match phone", light: "Light", dark: "Dark" }[S.theme] + (has("themes") ? " · custom colors" : "")) +
      row("currency", I.sale, "Currency", esc(S.currency)) +
      row("support", I.info, "Help & feedback", "Problem or idea? Email " + esc(C.SUPPORT_EMAIL)) +
      row("about", I.shield, "Privacy & about", "Encrypted — only you can read it") +
      row("reset", I.trash, "Erase all data", "Start over from scratch") + "</div>";
    out += '<p class="fine" data-act="secret" style="padding:12px">Hustle Tracker v' + esc(C.APP_VERSION) + "</p></main>";
    return out;
  }

  /* ---------- Sheets: logging ---------- */
  function saleSheet(pid) {
    var h = hustle(), p = product(pid) || h.products[0];
    var payOpts = [["cash", "Cash"], ["other", "Card / app"]];
    if (has("ious")) payOpts.push(["owed", "They owe me"]);
    openSheet(head("Log a sale") + productPicker(h, p.id) + qtyField("qty", "How many", 1) +
      moneyField("price", "Price each", p.price.toFixed(2)) +
      '<div class="field"><label>Paid with</label>' + chips("pay", payOpts, "cash") + "</div>" +
      '<div id="owed-name" hidden>' + textField("who", "Who owes you?", "", "Name") + "</div>" +
      '<div class="card" style="background:var(--surface-2);box-shadow:none;display:flex;justify-content:space-between;align-items:center"><span class="muted">Total</span><b class="num" id="sale-total" style="font-size:22px">' + money(p.price) + "</b></div>" +
      '<div class="actions"><button class="btn btn-primary" data-act="save-sale">Log sale</button></div>');
  }
  function updateSaleTotal() {
    var el = document.getElementById("sale-total"); if (!el) return;
    el.textContent = money(Math.max(0, int(sheetVal("qty"))) * num(sheetVal("price")));
    var ow = document.getElementById("owed-name"); if (ow) ow.hidden = sheetVal("pay") !== "owed";
  }
  function expenseSheet(pid) {
    var h = hustle();
    openSheet(head("Restock / expense", "Anything you spent money on for your hustle.") +
      textField("what", "What did you buy?", "", "e.g. supplies, gas, beads", "autofocus") +
      moneyField("cost", "Total cost", "") + productPicker(h, pid == null ? (h.products[0] || {}).id : pid, true) +
      qtyField("qty", "Items added to stock", h.products.length ? 12 : 0) +
      '<p class="help muted" style="font-size:12px;margin:-6px 2px 0">Use 0 if this didn\'t add stock (like gas or ads).</p>' +
      '<div class="actions"><button class="btn btn-primary" data-act="save-expense">Save expense</button></div>');
  }
  function outSheet(type) {
    var h = hustle();
    openSheet(head(type === "used" ? "Used myself" : "Gave away / trade", "Takes it out of stock. No money is counted.") +
      productPicker(h, (h.products[0] || {}).id) + qtyField("qty", "How many", 1) +
      textField("note", type === "gift" ? "Who / what for? (optional)" : "Note (optional)", "", type === "gift" ? "e.g. Trade with Sam" : "") +
      '<div class="actions"><button class="btn btn-primary" data-act="save-out" data-type="' + type + '">Save</button></div>');
  }
  function iouSheet() {
    var h = hustle(), p = h.products[0];
    openSheet(head("Owes me / prepaid") + '<div class="field">' + chips("kind", [["owed", "They owe me"], ["prepaid", "They prepaid"]], "owed") + "</div>" +
      textField("who", "Name", "", "Who?", "autofocus") + productPicker(h, p && p.id) + qtyField("qty", "How many items", 1) +
      moneyField("amt", "Amount", p ? p.price.toFixed(2) : "", "“Owes me”: you gave the items, money comes later. “Prepaid”: they paid, you still owe them the items.") +
      '<div class="actions"><button class="btn btn-primary" data-act="save-iou">Save</button></div>');
  }
  function iousSheet() {
    var h = hustle(), ow = owed(h), pp = prepaid(h);
    function rows(list, kind) {
      if (!list.length) return '<p class="muted center" style="padding:14px 0">' + (kind === "owed" ? "Nobody owes you right now." : "No prepaid orders waiting.") + "</p>";
      return '<div class="list">' + list.map(function (e) {
        return '<div class="row"><div class="ic">' + I.people + '</div><div class="main"><div class="t">' + esc(e.note || "Someone") + '</div><div class="s">' + e.qty + " " + esc(pName(e.productId)) + " · " + when(e.ts) + '</div></div><span class="amt num">' + money(e.amount) + '</span><button class="btn btn-tonal" style="min-height:44px;padding:0 12px;font-size:14px" data-act="settle" data-id="' + e.id + '">' + (kind === "owed" ? "Paid" : "Given") + "</button></div>";
      }).join("") + "</div>";
    }
    openSheet(head("Who owes me") + '<h2 class="section-title" style="margin-top:4px">They owe you · ' + money(ow.reduce(function (a, e) { return a + e.amount; }, 0)) + "</h2>" + rows(ow, "owed") +
      '<h2 class="section-title">Prepaid — still to give</h2>' + rows(pp, "prepaid") +
      '<div class="actions"><button class="btn btn-primary" data-act="iou">' + I.plus + "Add IOU</button></div>");
  }
  function entrySheet(id) {
    var e = S.entries.find(function (x) { return x.id === id; }); if (!e) return;
    openSheet(head(e.type === "sale" ? "Sale" : e.type === "expense" ? "Expense" : e.type === "used" ? "Used myself" : "Gave away") +
      '<div class="list">' + [["When", new Date(e.ts).toLocaleString()], ["Item", pName(e.productId)], ["Quantity", e.qty], ["Amount", money(e.amount)], ["Paid with", e.status === "owed" ? "Owes you" : e.status === "prepaid" ? "Prepaid" : e.pay === "other" ? "Card / app" : e.type === "sale" ? "Cash" : "—"], ["Note", e.note || "—"]].map(function (r) { return '<div class="row"><div class="main"><div class="s">' + r[0] + '</div><div class="t">' + esc(r[1]) + "</div></div></div>"; }).join("") + "</div>" +
      '<div class="actions"><button class="btn btn-danger" data-act="del-entry" data-id="' + e.id + '">' + I.trash + "Delete this entry</button></div>");
  }
  function productSheet(id) {
    var p = product(id), s = p ? stockOf(p) : null;
    openSheet(head(p ? "Edit item" : "Add an item") + textField("pname", "Name", p ? p.name : "", "e.g. Lemonade", p ? "" : "autofocus") +
      moneyField("pprice", "Price each", p ? p.price.toFixed(2) : "") +
      '<div class="field"><label for="f-pcount">How many do you have right now?</label><input id="f-pcount" name="pcount" inputmode="numeric" value="' + (s == null ? "" : s) + '" placeholder="Leave blank to skip counting"></div>' +
      '<div class="field"><label for="f-plow">Warn me when stock hits</label><input id="f-plow" name="plow" inputmode="numeric" value="' + (p && p.lowAt != null ? p.lowAt : 3) + '"></div>' +
      '<div class="actions"><button class="btn btn-primary" data-act="save-product" data-id="' + (p ? p.id : "") + '">Save</button>' + (p && hustle().products.length > 1 ? '<button class="btn btn-danger" data-act="del-product" data-id="' + p.id + '">Remove item</button>' : "") + "</div>");
  }
  function hustlesSheet() {
    var list = S.hustles.map(function (h) { var st = stats(h); return '<button class="row" data-act="pick-hustle" data-id="' + h.id + '"><div class="ic' + (h.id === hustle().id ? " sale" : "") + '">' + (h.id === hustle().id ? I.check : I.sale) + '</div><div class="main"><div class="t">' + esc(h.name) + '</div><div class="s">' + h.products.length + " item(s) · profit " + money(st.profit) + "</div></div></button>"; }).join("");
    var canAdd = has("multi") || S.hustles.length < C.FREE_LIMITS.hustles;
    openSheet(head("Your hustles") + '<div class="list">' + list + "</div>" + textField("rename", "Rename “" + esc(hustle().name) + "”", hustle().name, "") +
      '<div class="actions"><button class="btn btn-plain" data-act="rename-hustle">Save name</button><button class="btn btn-primary" data-act="' + (canAdd ? "new-hustle" : "plans") + '" data-why="multi">' + I.plus + "New hustle" + (canAdd ? "" : " · Plus") + "</button></div>");
  }
  function newHustleSheet() {
    openSheet(head("New hustle") + textField("hn", "Name", "", "e.g. Car Washing", "autofocus") + textField("hi", "What do you sell?", "", "e.g. Wash a car") + moneyField("hp", "Price for one", "") +
      '<div class="actions"><button class="btn btn-primary" data-act="save-hustle">Create hustle</button></div>');
  }
  function goalSheet() {
    var g = S.goal || {};
    openSheet(head("Savings goal", "Your all-time profit counts toward it.") + textField("gname", "What are you saving for?", g.name || "", "e.g. New bike", "autofocus") + moneyField("gtarget", "Goal amount", g.target ? g.target.toFixed(2) : "") +
      '<div class="actions"><button class="btn btn-primary" data-act="save-goal">Save goal</button>' + (S.goal ? '<button class="btn btn-danger" data-act="del-goal">Remove goal</button>' : "") + "</div>");
  }
  function helperSheet() {
    var h = hustle(), p = h.products[0], st = stats(h);
    openSheet(head("Price & break-even helper", "Try a price and see how many you need to sell.") +
      moneyField("hspent", "Money spent so far", st.out.toFixed(2)) + moneyField("hprice", "If I charge", p ? p.price.toFixed(2) : "2.00") +
      '<div class="field"><label for="f-hhave">Items I have to sell</label><input id="f-hhave" name="hhave" inputmode="numeric" value="' + (p && stockOf(p) != null ? Math.max(0, stockOf(p)) : 12) + '"></div>' +
      '<div class="card" style="background:var(--surface-2);box-shadow:none" id="helper-out"></div>');
    updateHelper();
  }
  function updateHelper() {
    var el = document.getElementById("helper-out"); if (!el) return;
    var spent = num(sheetVal("hspent")), price = num(sheetVal("hprice")), have = int(sheetVal("hhave")), inn = stats(hustle()).inn;
    var need = price > 0 ? Math.max(0, Math.ceil((spent - inn) / price)) : null;
    var ifAll = r2(inn + have * price - spent);
    el.innerHTML = price > 0 ? '<div class="muted" style="font-size:14px">To break even at ' + money(price) + '</div><div class="num" style="font-size:30px;font-weight:780">' + (need === 0 ? "Already there" : "Sell " + need + " more") + '</div><div class="muted" style="font-size:14px;margin-top:6px">If you sell all ' + have + ': <b class="num ' + (ifAll < 0 ? "neg" : "pos") + '">' + money(ifAll, true) + "</b> profit</div>" : '<span class="muted">Enter a price above $0.</span>';
  }

  /* ---------- Plans & license ---------- */
  function plansSheet(why) {
    var y = UI.yearly, P = C.PRICES;
    function price(t) { return y ? '<span class="pp num">' + money(P[t].yearly) + '<small>/yr</small></span>' : '<span class="pp num">' + money(P[t].monthly) + "<small>/mo</small></span>"; }
    function per(t) { return y ? money(P[t].yearly / 12) + "/mo · save " + Math.round((1 - P[t].yearly / (P[t].monthly * 12)) * 100) + "%" : "billed monthly"; }
    function li(arr) { return "<ul>" + arr.map(function (x) { return "<li>" + I.check + "<span>" + x + "</span></li>"; }).join("") + "</ul>"; }
    var cur = tier();
    var compTxt = isComp() ? '<div class="banner info comp-banner">' + I.star + "<span><b>" + tierLabel(cur) + " · complimentary</b> — your account has " + tierLabel(cur) + " for free. No license key needed.</span></div>" : "";
    var whyTxt = compTxt ? compTxt : why && NEED[why] ? '<div class="banner info">' + I.lock + "<span>That's a " + tierLabel(NEED[why]) + " feature. Try it free for a month.</span></div>" : "";
    openSheet(head("Choose your plan") + whyTxt +
      '<div class="seg plans-toggle" role="group" aria-label="Billing"><button data-act="billing" data-v="m" aria-pressed="' + !y + '">Monthly</button><button data-act="billing" data-v="y" aria-pressed="' + y + '">Yearly <span class="save">BEST VALUE</span></button></div>' +
      '<div class="plan"><div class="ph"><span class="pn">Free</span><span class="pp num">' + S.currency + '0</span></div>' + li(["Up to " + C.FREE_LIMITS.hustles + " hustles, " + C.FREE_LIMITS.products + " items each", "One-tap sales, expenses & stock", "Profit today, this week, all-time", "Break-even counter", "Up to " + C.FREE_LIMITS.notes + " notes"]) + (cur === "free" ? '<p class="fine" style="margin:0">Your current plan</p>' : "") + "</div>" +
      '<div class="plan hot"><span class="ribbon">MOST POPULAR</span><div class="ph"><span class="pn">Plus</span>' + price("plus") + '</div><div class="pe">' + per("plus") + "</div>" + li(["Unlimited hustles & items", "Unlimited notes with checklists & templates", "Weekly & monthly profit charts", "Who owes me + prepaid orders", "Savings goal with progress", "Low-stock alerts", "Export to spreadsheet (CSV)"]) +
      '<button class="btn btn-primary btn-block" data-act="buy" data-t="plus">' + (cur === "plus" ? "Current plan" : "Start " + C.TRIAL_TEXT) + "</button></div>" +
      '<div class="plan"><div class="ph"><span class="pn">Pro</span>' + price("pro") + '</div><div class="pe">' + per("pro") + "</div>" + li(["Everything in Plus", "<b>AI Coach — bring your own AI</b> (free Gemini key works)", "AI writing help in your notes", "Best sellers & profit per item", "Price & break-even helper", "Backup & restore to a new phone", "Custom color themes"]) +
      '<button class="btn btn-tonal btn-block" data-act="buy" data-t="pro">' + (cur === "pro" ? "Current plan" : "Start " + C.TRIAL_TEXT) + "</button></div>" +
      '<p class="fine">' + C.TRIAL_TEXT + ", then " + (y ? "billed yearly" : "billed monthly") + ". Cancel anytime from your Gumroad receipt. Payments are handled by Gumroad.</p>" +
      '<button class="link btn-block" data-act="license">Already subscribed? Enter your license key</button>', true);
  }
  function licenseSheet(msg) {
    var L = S.license;
    var status = L ? (L.valid ? '<div class="banner info">' + I.check + "<span>Active: " + tierLabel(L.tier) + " · last checked " + when(L.checkedAt) + "</span></div>" : '<div class="banner">' + I.alert + "<span>" + esc(L.message || "This key isn't active.") + "</span></div>") : "";
    openSheet(head("Enter license key", "After you subscribe, Gumroad emails you a receipt with a license key. Paste it here.") + status + (msg ? '<div class="banner">' + I.alert + "<span>" + esc(msg) + "</span></div>" : "") +
      textField("lkey", "License key", L ? L.key : "", "XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX", 'autocomplete="off" autocapitalize="characters" spellcheck="false"') +
      '<div class="actions"><button class="btn btn-primary" data-act="verify">Unlock</button>' + (L ? '<button class="btn btn-danger" data-act="remove-license">Remove key from this phone</button>' : "") + "</div>");
  }
  function evaluatePurchase(res) {
    if (!res || !res.success) return { valid: false, message: (res && res.message) || "That key wasn't found." };
    var p = res.purchase || {};
    if (p.refunded) return { valid: false, message: "This purchase was refunded." };
    if (p.chargebacked || (p.disputed && !p.dispute_won)) return { valid: false, message: "This purchase was disputed." };
    if (p.subscription_ended_at) return { valid: false, message: "This membership has ended." };
    if (p.subscription_cancelled_at && new Date(p.subscription_cancelled_at).getTime() <= Date.now()) return { valid: false, message: "This membership was cancelled." };
    if (p.subscription_failed_at && new Date(p.subscription_failed_at).getTime() <= Date.now()) return { valid: false, message: "The last payment failed. Update your card on Gumroad." };
    var v = String(p.variants || p.tier || "").toLowerCase();
    var t = v.indexOf(C.TIER_MATCH.pro) >= 0 ? "pro" : "plus";
    return { valid: true, tier: t };
  }
  function verifyLicense(key, firstTime) {
    if (/REPLACE_WITH/.test(C.GUMROAD_PRODUCT_ID)) return Promise.resolve({ valid: false, message: "The store isn't set up yet (missing product ID)." });
    var body = new URLSearchParams({ product_id: C.GUMROAD_PRODUCT_ID, license_key: key.trim(), increment_uses_count: firstTime ? "true" : "false" });
    return fetch("https://api.gumroad.com/v2/licenses/verify", { method: "POST", body: body })
      .then(function (r) { return r.json().catch(function () { return { success: false, message: "Unexpected reply from Gumroad." }; }); })
      .then(evaluatePurchase);
  }
  function recheckLicense() {
    if (locked()) return;
    var L = S.license; if (!L || !L.key || !navigator.onLine) return;
    if (Date.now() - (L.checkedAt || 0) < C.RECHECK_DAYS * DAY) return;
    verifyLicense(L.key, false).then(function (r) {
      L.checkedAt = Date.now(); L.valid = r.valid; L.message = r.message;
      if (r.valid) { L.tier = r.tier; L.lastOkAt = Date.now(); }
      save(); render();
    }).catch(function () { /* offline or blocked: keep cached result (grace period) */ });
  }

  /* ---------- Settings sheets ---------- */
  var ACCENTS = [["emerald", "#0a7a4f"], ["ocean", "#1d4ed8"], ["grape", "#6d28d9"], ["sunset", "#b33d0a"], ["rose", "#b5175a"]];
  function appearanceSheet() {
    openSheet(head("Appearance") + '<div class="field"><label>Mode</label>' + chips("theme", [["system", "Match phone"], ["light", "Light"], ["dark", "Dark"]], S.theme) + "</div>" +
      '<div class="field"><label>Accent color ' + (has("themes") ? "" : lockPill("themes")) + '</label><div class="swatches">' + ACCENTS.map(function (a) { return '<button class="swatch" style="background:' + a[1] + '" aria-label="' + a[0] + '" aria-pressed="' + (has("themes") ? S.accent === a[0] : a[0] === "emerald") + '" data-act="' + (has("themes") ? "accent" : "plans") + '" data-why="themes" data-v="' + a[0] + '"></button>'; }).join("") + "</div></div>" +
      '<div class="actions"><button class="btn btn-primary" data-act="close">Done</button></div>');
  }
  function currencySheet() {
    openSheet(head("Currency") + chips("cur", [["$", "$ Dollar"], ["€", "€ Euro"], ["£", "£ Pound"], ["C$", "C$"], ["A$", "A$"], ["₹", "₹ Rupee"], ["¥", "¥ Yen"]], S.currency) +
      '<div class="actions"><button class="btn btn-primary" data-act="save-cur">Save</button></div>');
  }
  function aboutSheet() {
    openSheet(head("Privacy & about") + '<div class="card" style="box-shadow:none;background:var(--surface-2)"><p style="margin-top:0"><b>Only you can read your data.</b> Before anything is saved, it\'s locked on your device with AES-256 encryption using a key made from your password. An encrypted copy is stored on Hustle Tracker\'s server so you can log in on any device — but the server never gets your password or the key, so nobody but you can read it, not even us.</p>' +
      "<p>Besides syncing your encrypted copy, the app only connects to the internet to: check your license key with Gumroad (just the key), and — only if you turn on AI Coach — send your hustle data to the AI company <i>you</i> pick, using <i>your</i> key.</p>" +
      '<p>No ads. No trackers. Your AI key stays only on the device where you typed it. Forgotten passwords can\'t be reset — if you forget yours, your data can\'t be opened, so keep it somewhere safe.</p>' +
      '<p style="margin-bottom:0"><b>Questions or complaints?</b> Email <a href="mailto:' + esc(C.SUPPORT_EMAIL) + '?subject=Hustle%20Tracker">' + esc(C.SUPPORT_EMAIL) + '</a></p></div>' +
      '<p class="fine">Hustle Tracker v' + esc(C.APP_VERSION) + "</p>");
  }
  function resetSheet() {
    openSheet(head("Erase all data?", "This deletes every hustle, sale and note in your account, on every device you're logged in to. Your account and license stay. It can't be undone.") +
      '<div class="actions"><button class="btn btn-plain" data-act="close">Keep my data</button><button class="btn btn-danger" data-act="reset-confirm">Erase everything</button></div>');
  }
  function backupSheet() {
    openSheet(head("Backup & restore", "Save a backup file, then open it on your new phone to bring everything over. Your AI key is not included.") +
      '<div class="actions"><button class="btn btn-primary" data-act="backup-dl">' + I.download + 'Download backup</button><label class="btn btn-plain" for="restore-file">' + I.upload + 'Restore from file</label><input id="restore-file" type="file" accept="application/json,.json" hidden></div>' +
      '<h2 class="section-title" style="margin-top:18px">Import</h2><p class="help" style="margin-top:0">Add hustles from an import or backup file without replacing anything. Things you already have are kept, and importing the same file twice won\'t make copies.</p>' +
      '<div class="actions"><label class="btn btn-plain" for="import-file">' + I.upload + 'Import file (keeps your data)</label><input id="import-file" type="file" accept="application/json,.json" hidden></div>');
  }
  function demoSheet() {
    openSheet(head("Demo / test mode", "Hidden preview switch for testing paid features. Not shown to normal users.") +
      '<div class="field"><label>Preview as</label>' + chips("dtier", [["off", "Off (real)"], ["free", "Free"], ["plus", "Plus"], ["pro", "Pro"]], S.demo.on ? S.demo.tier : "off") + "</div>" +
      '<div class="field"><label>AI Coach</label>' + chips("dmock", [["0", "Real provider"], ["1", "Mock AI replies"]], S.demo.aiMock ? "1" : "0") + "</div>" +
      '<div class="actions"><button class="btn btn-primary" data-act="save-demo">Apply</button><button class="btn btn-plain" data-act="sample">Load sample data (replaces data)</button></div>');
  }

  /* ---------- Export / backup ---------- */
  function download(name, text, type) {
    var b = new Blob([text], { type: type }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function exportCSV() {
    var rows = [["Date", "Hustle", "Item", "Type", "Qty", "Amount", "Paid with", "Status", "Note"]];
    S.entries.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (e) {
      var h = S.hustles.find(function (x) { return x.id === e.hustleId; });
      rows.push([new Date(e.ts).toISOString(), h ? h.name : "", pName(e.productId), e.type, e.qty, e.amount.toFixed(2), e.pay || "", e.status || "", e.note || ""]);
    });
    download("hustle-tracker.csv", rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"), "text/csv");
    toast("Spreadsheet downloaded");
  }
  function backupData() {
    var copy = JSON.parse(JSON.stringify(S)); copy.ai.keys = {}; copy.license = null; copy.demo = defaults().demo;
    download("hustle-tracker-backup-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify({ app: "hustle-tracker", v: 1, data: copy }), "application/json");
    toast("Backup saved");
  }
  function restoreData(file) {
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var j = JSON.parse(rd.result); if (j.app !== "hustle-tracker" || !j.data || !Array.isArray(j.data.hustles)) throw 0;
        var keep = { license: S.license, ai: S.ai, demo: S.demo };
        S = Object.assign(defaults(), j.data, { license: keep.license, demo: keep.demo, ai: Object.assign({}, j.data.ai || {}, { keys: keep.ai.keys }) });
        S.ai = Object.assign(defaults().ai, S.ai);
        save(); closeSheet(); render(); toast("Backup restored");
      } catch (e) { toast("That file isn't a Hustle Tracker backup."); }
    };
    rd.readAsText(file);
  }

  // Import = merge. Adds hustles/entries/notes not already in the account; never replaces or deletes.
  // A hustle in the file with the same name as one you have (e.g. "Soda selling") goes INTO that hustle,
  // and items with the same name are matched, so your existing stock count stays the same.
  function mergeImport(j) {
    if (!j || j.app !== "hustle-tracker" || !j.data || !Array.isArray(j.data.hustles)) throw new Error("bad");
    var d = j.data, add = { hustles: 0, entries: 0, notes: 0, merged: 0 }, first = null;
    function ids(a) { var m = {}; a.forEach(function (x) { if (x && x.id != null) m[x.id] = 1; }); return m; }
    function nm(x) { return String(x || "").trim().toLowerCase().replace(/\s+/g, " "); }
    var eid = ids(S.entries), nid = ids(S.notes), hmap = {}, pmap = {}, adjust = [];
    d.hustles.forEach(function (h) {
      if (!h || h.id == null || !Array.isArray(h.products)) return;
      var t = S.hustles.filter(function (x) { return x.id === h.id; })[0];
      if (!t) {
        var same = S.hustles.filter(function (x) { return nm(x.name) === nm(h.name); });
        t = same.filter(function (x) { return x.id === S.activeHustle; })[0] || same[0];
        if (t) add.merged++;
      }
      if (!t) { t = clone(h); S.hustles.push(t); add.hustles++; if (!first) first = t.id; hmap[h.id] = t.id; h.products.forEach(function (p) { pmap[p.id] = p.id; }); return; }
      hmap[h.id] = t.id; if (!first) first = t.id;
      h.products.forEach(function (p) {
        var tp = t.products.filter(function (x) { return x.id === p.id; })[0] || t.products.filter(function (x) { return nm(x.name) === nm(p.name); })[0];
        if (!tp) { tp = clone(p); t.products.push(tp); }
        else if (tp.initial != null && tp.id !== p.id) adjust.push(tp);
        pmap[p.id] = tp.id;
      });
    });
    var before = {}; adjust.forEach(function (p) { before[p.id] = stockOf(p); });
    (d.entries || []).forEach(function (e) {
      if (!e || e.id == null || eid[e.id] || !hmap[e.hustleId] || typeof e.amount !== "number" || typeof e.ts !== "number") return;
      var c = clone(e); c.hustleId = hmap[e.hustleId]; if (c.productId != null && pmap[c.productId]) c.productId = pmap[c.productId];
      S.entries.push(c); eid[e.id] = 1; add.entries++;
    });
    // Keep the stock count you already had (you counted it yourself), instead of adding the file's history on top.
    adjust.forEach(function (p) { var now = stockOf(p); if (now != null && before[p.id] != null) p.initial = (p.initial || 0) - (now - before[p.id]); });
    (d.notes || []).forEach(function (n) { if (!n || n.id == null || nid[n.id]) return; S.notes.push(clone(n)); nid[n.id] = 1; add.notes++; });
    if (first && add.entries) S.activeHustle = first;
    else if (first && (!S.activeHustle || !S.hustles.some(function (h) { return h.id === S.activeHustle; }))) S.activeHustle = first;
    if (add.hustles || add.entries) S.onboarded = true;
    return add;
  }
  function importData(file) {
    var rd = new FileReader();
    rd.onload = function () {
      var add;
      try { add = mergeImport(JSON.parse(rd.result)); } catch (e) { toast("That file isn't a Hustle Tracker import or backup."); return; }
      if (!add.hustles && !add.entries && !add.notes) { toast("Nothing new — that file is already in your account."); return; }
      save(); closeSheet(); UI.tab = "home"; render();
      toast("Imported " + (add.hustles ? add.hustles + " hustle" + (add.hustles > 1 ? "s" : "") + ", " : "") + (add.merged && !add.hustles ? "into your hustle: " : "") + add.entries + " entr" + (add.entries === 1 ? "y" : "ies") + (add.notes ? ", " + add.notes + " note" + (add.notes > 1 ? "s" : "") : ""));
    };
    rd.readAsText(file);
  }

  /* ---------- Sample data (demo) ---------- */
  function sampleData() {
    var now = Date.now(), d = function (days, h) { return startOfDay(now - days * DAY) + (h || 12) * 3600000; };
    var soda = { id: uid(), name: "Ben's Sodas", products: [{ id: uid(), name: "Dr Pepper", price: 2, initial: 0, lowAt: 5 }, { id: uid(), name: "Sprite", price: 1.5, initial: 0, lowAt: 3 }] };
    var lawn = { id: uid(), name: "Lawn Mowing", products: [{ id: uid(), name: "Mow a lawn", price: 15, initial: null, lowAt: null }] };
    var dp = soda.products[0].id, sp = soda.products[1].id, E = [];
    function add(o) { o.id = uid(); o.hustleId = o.hustleId || soda.id; E.push(o); }
    add({ type: "expense", productId: dp, qty: 12, amount: 9.49, note: "12-pack restock", ts: d(12, 16) });
    add({ type: "expense", productId: sp, qty: 12, amount: 6.99, note: "Sprite 12-pak", ts: d(9, 17) });
    add({ type: "expense", productId: dp, qty: 12, amount: 9.49, note: "12-pack restock", ts: d(4, 16) });
    [[11, 2], [10, 1], [9, 2], [8, 1], [7, 3], [6, 1], [5, 2], [4, 1], [3, 2], [2, 1], [1, 2], [0, 1]].forEach(function (x, i) { add({ type: "sale", productId: i % 3 === 2 ? sp : dp, qty: x[1], amount: x[1] * (i % 3 === 2 ? 1.5 : 2), pay: i % 4 === 0 ? "other" : "cash", ts: d(x[0], 13) }); });
    var dup = { type: "sale", productId: dp, qty: 1, amount: 2, pay: "cash", ts: d(0, 15) }; add(dup); add(Object.assign({}, dup, { ts: dup.ts + 40000 }));
    add({ type: "sale", productId: dp, qty: 1, amount: 20, pay: "cash", ts: d(1, 15), note: "" });
    add({ type: "used", productId: dp, qty: 1, amount: 0, ts: d(6, 20) });
    add({ type: "gift", productId: sp, qty: 1, amount: 0, note: "trde w/ Sam", ts: d(3, 14) });
    add({ type: "sale", productId: dp, qty: 1, amount: 2, status: "owed", note: "Alex", ts: d(2, 12) });
    add({ type: "sale", productId: dp, qty: 2, amount: 4, status: "prepaid", note: "Jordan", ts: d(1, 12) });
    add({ hustleId: lawn.id, type: "sale", productId: lawn.products[0].id, qty: 1, amount: 15, pay: "cash", ts: d(5, 10) });
    add({ hustleId: lawn.id, type: "expense", productId: "", qty: 0, amount: 6, note: "Gas", ts: d(5, 9) });
    S.hustles = [soda, lawn]; S.activeHustle = soda.id; S.entries = E; S.onboarded = true;
    S.goal = { name: "AirPods", target: 129 }; S.ai.chat = [];
    var t0 = Date.now();
    S.notes = [
      { id: uid(), title: "Restock list", body: '<h2>Hy-Vee run Saturday</h2><ul class="check"><li data-done="true">Dr Pepper 12-pack ($9.49)</li><li>Sprite 12-pack</li><li>Bag of ice</li><li>$1 bills for change</li></ul><p>Budget: <b>$20</b></p>', pinned: true, hustleId: soda.id, aiShare: true, created: t0 - 2 * DAY, updated: t0 - 3600000 },
      { id: uid(), title: "Customer notes", body: "<h2>Regulars</h2><ul><li>Alex — Dr Pepper every lunch, pays Fridays</li><li>Jordan — prepaid 2, wants Sprite next</li><li>Sam — likes trades</li></ul>", pinned: false, hustleId: soda.id, aiShare: true, created: t0 - 5 * DAY, updated: t0 - DAY },
      { id: uid(), title: "Ideas", body: "<p>sell cold drinks after basketball practice. maybe add chips or candy bars. make a sign with prices</p>", pinned: false, hustleId: null, aiShare: false, created: t0 - 6 * DAY, updated: t0 - 2 * DAY }
    ];
  }

  /* ---------- AI Coach (Pro, bring your own key) ---------- */
  var AIP = C.AI_PROVIDERS;
  function aiKey() { return S.ai.keys[S.ai.provider] || ""; }
  function aiModel() { return S.ai.models[S.ai.provider] || AIP[S.ai.provider].defaultModel; }
  function aiReady() { return S.demo.aiMock || !!aiKey(); }
  function aiSetupSheet(msg) {
    var pv = S.ai.provider, P = AIP[pv];
    openSheet(head("Set up your AI", "Use your own AI account. Your key is saved only on this phone and is only ever sent to " + esc(P.label) + ".") +
      (msg ? '<div class="banner">' + I.alert + "<span>" + esc(msg) + "</span></div>" : "") +
      '<div class="field"><label>AI provider</label>' + chips("prov", Object.keys(AIP).map(function (k) { return [k, AIP[k].label]; }), pv) + '<p class="help" id="prov-note">' + esc(P.note) + "</p></div>" +
      (pv === "gemini" ? '<div class="banner info">' + I.info + '<span>Free key in 1 minute: open <b>aistudio.google.com/apikey</b>, sign in with Google, tap <b>Create API key</b>, copy it, paste it below. (Under 18? Ask a parent to help — Google\'s terms may require it.)</span></div>' : '<div class="banner info">' + I.info + "<span>Get a key at <b>" + esc(P.keyUrl.replace("https://", "")) + "</b>. This provider charges per use on your account.</span></div>") +
      '<div class="field"><label for="f-akey">API key</label><input id="f-akey" name="akey" type="password" autocomplete="off" spellcheck="false" value="' + esc(S.ai.keys[pv] || "") + '" placeholder="Paste your key"></div>' +
      textField("amodel", "Model (advanced)", S.ai.models[pv] || P.defaultModel, P.defaultModel, 'autocomplete="off" spellcheck="false"') +
      '<div class="actions"><button class="btn btn-primary" data-act="save-ai">Save & test</button>' + (S.ai.keys[pv] ? '<button class="btn btn-danger" data-act="del-ai">Remove key</button>' : "") + "</div>");
  }

  // Compact snapshot of the user's own data that the AI reads.
  function aiNotes() {
    var mode = S.ai.notesMode || "picked";
    if (mode === "off") return [];
    return S.notes.filter(function (n) { return mode === "all" || n.aiShare; }).slice(0, 30).map(function (n) {
      return { title: n.title || "Untitled", hustle: n.hustleId ? (S.hustles.find(function (h) { return h.id === n.hustleId; }) || {}).name || null : null, text: noteText(n.body).slice(0, 1500) };
    });
  }
  function aiContext(noNotes) {
    var since = Date.now() - 90 * DAY;
    return JSON.stringify({
      currency: S.currency, today: new Date().toISOString().slice(0, 10),
      goal: S.goal, allTimeProfit: allProfit(),
      notes: noNotes ? undefined : aiNotes(),
      hustles: S.hustles.map(function (h) {
        var w = stats(h, Date.now() - 7 * DAY), all = stats(h);
        return {
          name: h.name, last7days: w, allTime: all, owedToYou: owed(h).map(function (e) { return { who: e.note, qty: e.qty, amount: e.amount }; }),
          prepaidToGive: prepaid(h).map(function (e) { return { who: e.note, qty: e.qty }; }),
          items: h.products.map(function (p) { return { id: p.id, name: p.name, price: p.price, inStock: stockOf(p), lowAlertAt: p.lowAt }; }),
          entries: entriesOf(h).filter(function (e) { return e.ts >= since; }).sort(function (a, b) { return a.ts - b.ts; }).slice(-250).map(function (e) {
            return { id: e.id, time: new Date(e.ts).toISOString().slice(0, 16), type: e.type, item: pName(e.productId), qty: e.qty, amount: e.amount, pay: e.pay || null, status: e.status || null, note: e.note || "" };
          })
        };
      })
    });
  }
  var SYS = "You are Hustle Coach inside the Hustle Tracker app. You help kids, teens and small sellers run side hustles (selling snacks, mowing lawns, crafts, tutoring). " +
    "Be friendly, specific and short. Use plain words a 12-year-old understands, show simple math, and use the user's currency. Keep advice safe, legal and age-appropriate; suggest asking a parent for anything involving money accounts, strangers or contracts. " +
    "Never invent numbers — use only the data provided. If the data includes the user's notes, you may use them (restock lists, customer notes, ideas). Format with short paragraphs and '- ' bullet points; use **bold** sparingly.\n\nThe user's data (JSON):\n";
  var TASKS = {
    summary: "Give my weekly summary: how the last 7 days went (profit, money in, spent, best seller, stock left, who owes me) and 3 specific tips for next week. Under 170 words.",
    pricing: "Look at my prices, costs per item and how fast things sell. Suggest whether to change any prices and how many of each item to restock next time, with the simple math. Under 170 words.",
    cleanup: "Check my log entries for likely mistakes: duplicate entries (same type, item, qty and amount within a few minutes), sale amounts that don't match qty x price (e.g. a typo like 20 instead of 2), typos in notes, restocks missing a quantity. " +
      'Reply with ONLY a JSON object, no other text: {"summary":"one short sentence","changes":[{"id":"<entry id from the data>","action":"update" or "delete","set":{"qty":number,"amount":number,"note":"text"},"reason":"short plain reason"}]}. ' +
      "Only include fields in set that should change. Use only ids that appear in the data. At most 10 changes. If nothing looks wrong, return an empty changes list."
  };

  function aiError(status, body) {
    var m = (body && (body.error && (body.error.message || body.error.type) || body.message)) || "";
    if (status === 401 || status === 403 || /api key not valid|invalid.*key|x-api-key|incorrect api key|permission/i.test(m)) return "Your AI key didn't work. Check that you copied the whole key, or make a new one.";
    if (status === 429 || /quota|rate limit|resource_exhausted/i.test(m)) return "The AI is busy or you hit your free limit. Wait a minute and try again (free Gemini limits reset daily).";
    if (status === 404 || /not found|model/i.test(m) && status === 400) return "That AI model name wasn't found. Open AI settings and try the default model.";
    if (status === 402 || /billing|credit|insufficient/i.test(m)) return "Your AI account needs billing or credits turned on.";
    if (status >= 500) return "The AI service is having problems right now. Try again in a bit.";
    return "Something went wrong talking to the AI" + (m ? ": " + m.slice(0, 140) : ".");
  }
  function callAI(task, history, sysOverride) {
    if (S.demo.aiMock) return new Promise(function (res) { setTimeout(function () { res(mockAI(task)); }, 650); });
    if (!navigator.onLine) return Promise.reject(new Error("You're offline. AI Coach needs internet — your data is still safe on your phone."));
    var pv = S.ai.provider, key = aiKey(), model = aiModel(), sys = sysOverride || (SYS + aiContext());
    var msgs = (history || []).slice(-10).map(function (m) { return { role: m.role === "ai" ? "assistant" : "user", content: m.text }; });
    var url, opts;
    if (pv === "gemini") {
      url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
      opts = { headers: { "content-type": "application/json", "x-goog-api-key": key }, body: { systemInstruction: { parts: [{ text: sys }] }, contents: msgs.map(function (m) { return { role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }; }), generationConfig: Object.assign({ temperature: 0.5, maxOutputTokens: 1400 }, task === "cleanup" ? { responseMimeType: "application/json" } : {}) } };
    } else if (pv === "openai") {
      url = "https://api.openai.com/v1/chat/completions";
      opts = { headers: { "content-type": "application/json", authorization: "Bearer " + key }, body: { model: model, messages: [{ role: "system", content: sys }].concat(msgs) } };
    } else {
      url = "https://api.anthropic.com/v1/messages";
      opts = { headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: { model: model, max_tokens: 1400, system: sys, messages: msgs } };
    }
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 60000);
    return fetch(url, { method: "POST", headers: opts.headers, body: JSON.stringify(opts.body), signal: ctl.signal })
      .catch(function (e) { throw new Error(e.name === "AbortError" ? "The AI took too long to answer. Try again." : (navigator.onLine ? "Couldn't reach the AI service. Check your connection and try again." : "You're offline. AI Coach needs internet.")); })
      .then(function (r) {
        clearTimeout(timer);
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(aiError(r.status, j));
          var text = pv === "gemini" ? ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(function (p) { return p.text || ""; }).join("")
            : pv === "openai" ? (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || ""
            : (j.content || []).filter(function (c) { return c.type === "text"; }).map(function (c) { return c.text; }).join("");
          if (!text) throw new Error("The AI sent back an empty answer" + (j.promptFeedback && j.promptFeedback.blockReason ? " (blocked: " + j.promptFeedback.blockReason + ")" : "") + ". Try again.");
          return text;
        });
      });
  }
  function mockAI(task) {
    if (/^note-/.test(task)) return mockNoteAI(task.slice(5));
    var h = hustle(), w = stats(h, Date.now() - 7 * DAY), best = productStats(h)[0];
    if (task === "cleanup") {
      var changes = [], es = entriesOf(h).slice().sort(function (a, b) { return a.ts - b.ts; });
      for (var i = 1; i < es.length; i++) { var a = es[i - 1], b = es[i]; if (a.type === b.type && a.productId === b.productId && a.qty === b.qty && a.amount === b.amount && b.ts - a.ts < 180000) changes.push({ id: b.id, action: "delete", reason: "Looks like a double tap — same sale logged twice within a minute." }); }
      es.forEach(function (e) { var p = product(e.productId); if (e.type === "sale" && p && e.amount > e.qty * p.price * 3) changes.push({ id: e.id, action: "update", set: { amount: r2(e.qty * p.price) }, reason: "Amount " + money(e.amount) + " is way above " + e.qty + " × " + money(p.price) + ". Probably a typo." }); if (/trde/i.test(e.note || "")) changes.push({ id: e.id, action: "update", set: { note: e.note.replace(/trde/i, "Trade") }, reason: "Spelling fix." }); });
      return JSON.stringify({ summary: "(Demo AI) I found " + changes.length + " things to check.", changes: changes });
    }
    if (task === "pricing") return "(Demo AI) **" + (best ? best.p.name : "Your item") + "** is your best seller.\n- You sell about " + Math.max(1, Math.round(w.sold / 7)) + " a day, so restock about " + Math.max(6, Math.round(w.sold * 1.5)) + " next time.\n- Raising the price by 25¢ would add about " + money(w.sold * 0.25) + " a week if sales hold.";
    if (task === "summary") return "(Demo AI) **This week:** " + money(w.profit) + " profit from " + w.sold + " sales.\n- Money in: " + money(w.inn) + ", spent: " + money(w.out) + ".\n- Tip: collect from people who owe you first.\n- Tip: restock before you run out — empty days earn $0.\n- Tip: try a 2-for deal on slow items.";
    return "(Demo AI) Great question! Based on your numbers you've made " + money(stats(h).profit) + " all-time. Keep logging every sale so I can give better tips.";
  }
  function md(t) {
    var lines = esc(t).split(/\n+/), out = "", inList = false;
    lines.forEach(function (l) {
      l = l.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#{1,4}\s*(.+)$/, "<b>$1</b>");
      var m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (m) { if (!inList) { out += "<ul>"; inList = true; } out += "<li>" + m[1] + "</li>"; }
      else { if (inList) { out += "</ul>"; inList = false; } if (l.trim()) out += "<p>" + l + "</p>"; }
    });
    return out + (inList ? "</ul>" : "");
  }
  function parseJSON(text) { var s = text.indexOf("{"), e = text.lastIndexOf("}"); if (s < 0 || e < 0) return null; try { return JSON.parse(text.slice(s, e + 1)); } catch (x) { return null; } }

  function coachSheet() {
    var pv = AIP[S.ai.provider];
    var msgs = S.ai.chat.map(function (m) { return m.role === "user" ? '<div class="bubble me">' + esc(m.text) + "</div>" : '<div class="bubble ai' + (m.err ? " err" : "") + '">' + (m.err ? esc(m.text) : md(m.text)) + "</div>"; }).join("");
    var prop = UI.proposal ? proposalCard() : "";
    var setup = aiReady() ? "" : '<div class="card center" style="padding:22px"><div class="empty" style="padding:6px 0"><div class="art">' + I.key + '</div><b>Connect your own AI</b>Paste a free Google Gemini key (or OpenAI / Anthropic). It stays on this phone.</div><button class="btn btn-primary btn-block" data-act="ai-setup">Set up AI</button></div>';
    openSheet('<div class="sheet-head"><div><h3>AI Coach</h3><button class="pill" data-act="ai-setup" style="min-height:28px">' + (S.demo.aiMock ? "Mock AI (demo)" : esc(pv.label) + (aiKey() ? " · your key" : " · not set")) + " · change</button></div><button class=\"icon-btn\" data-act=\"close\" aria-label=\"Close\">" + I.close + "</button></div>" +
      '<div class="banner info" style="margin-top:12px">' + I.shield + "<span>When you use AI Coach, your hustle data (sales, stock, notes, names in IOUs) is sent to " + esc(pv.label) + " using your key. Nothing changes without your OK.</span></div>" + setup +
      (aiReady() ? '<div class="tiles" style="grid-template-columns:1fr 1fr 1fr">' + coachTile("summary", I.chart, "Weekly summary") + coachTile("pricing", I.tag, "Prices & restock") + coachTile("cleanup", I.broom, "Clean up logs") + "</div>" : "") +
      '<div id="chat">' + msgs + prop + (UI.coachBusy ? '<div class="bubble ai typing"><i></i><i></i><i></i></div>' : "") + "</div>" +
      (aiReady() ? '<div class="notes-mode"><span class="muted">Coach can read:</span>' + chips("nmode", [["off", "No notes"], ["picked", "Picked notes"], ["all", "All notes"]], S.ai.notesMode || "picked") + "</div>" : "") +
      (aiReady() ? '<div class="composer"><input name="ask" placeholder="Ask about your hustle…" autocomplete="off" enterkeyhint="send"' + (UI.coachBusy ? " disabled" : "") + '><button class="btn btn-primary" data-act="ask" aria-label="Send"' + (UI.coachBusy ? " disabled" : "") + ">" + I.send + "</button></div>" : "") +
      (S.ai.chat.length ? '<button class="link btn-block" data-act="clear-chat">Clear chat</button>' : ""), true);
    var c = document.getElementById("chat"); if (c && c.lastElementChild) c.lastElementChild.scrollIntoView({ block: "nearest" });
  }
  function coachTile(t, icon, label) { return '<button class="tile" style="min-height:92px;padding:12px" data-act="coach-task" data-t="' + t + '"' + (UI.coachBusy ? " disabled" : "") + '><div class="ic">' + icon + "</div><b style=\"font-size:13px;margin-top:8px\">" + label + "</b></button>"; }
  function proposalCard() {
    var P = UI.proposal;
    if (!P.changes.length) return '<div class="bubble ai"><p>' + esc(P.summary || "Your logs look clean — nothing to fix.") + "</p></div>";
    return '<div class="card proposal"><h2>Suggested fixes — you decide</h2><p class="muted" style="margin:0 0 8px;font-size:14px">' + esc(P.summary || "") + "</p>" +
      P.changes.map(function (c, i) {
        var e = S.entries.find(function (x) { return x.id === c.id; });
        var desc = c.action === "delete" ? "Delete: " : "Change: ";
        desc += e.type + " " + e.qty + " " + pName(e.productId) + " " + money(e.amount) + " (" + when(e.ts) + ")";
        var setTxt = c.action === "update" ? Object.keys(c.set).map(function (k) { return k + ": " + (k === "amount" ? money(e[k]) + " → " + money(c.set[k]) : esc(e[k] == null ? "" : e[k]) + " → " + esc(c.set[k])); }).join(", ") : "";
        return '<label class="prop-row"><input type="checkbox" data-pi="' + i + '" checked><span><b>' + esc(desc) + "</b>" + (setTxt ? "<br>" + setTxt : "") + '<br><span class="muted">' + esc(c.reason || "") + "</span></span></label>";
      }).join("") +
      '<div class="actions"><button class="btn btn-primary" data-act="apply-fixes">Apply checked fixes</button><button class="btn btn-plain" data-act="dismiss-fixes">No thanks</button></div></div>';
  }
  function sanitizeChanges(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    return list.filter(function (c) {
      if (!c || seen[c.id]) return false;
      var e = S.entries.find(function (x) { return x.id === c.id; }); if (!e) return false;
      if (c.action === "delete") { seen[c.id] = 1; return true; }
      if (c.action !== "update" || !c.set || typeof c.set !== "object") return false;
      var set = {};
      if (c.set.qty != null && isFinite(+c.set.qty) && +c.set.qty >= 0) set.qty = Math.round(+c.set.qty);
      if (c.set.amount != null && isFinite(+c.set.amount) && +c.set.amount >= 0) set.amount = r2(+c.set.amount);
      if (typeof c.set.note === "string") set.note = c.set.note.slice(0, 120);
      Object.keys(set).forEach(function (k) { if (set[k] === e[k]) delete set[k]; });
      if (!Object.keys(set).length) return false;
      c.set = set; seen[c.id] = 1; return true;
    }).slice(0, 10);
  }
  function runCoach(task, question) {
    if (UI.coachBusy) return;
    var label = { summary: "Give me my weekly summary", pricing: "Help with prices & restocking", cleanup: "Clean up my logs" }[task] || question;
    S.ai.chat.push({ role: "user", text: label }); UI.proposal = null; UI.coachBusy = true; save(); coachSheet();
    var hist = task === "chat" ? S.ai.chat.filter(function (m) { return !m.err; }) : [{ role: "user", text: TASKS[task] }];
    callAI(task, hist).then(function (text) {
      if (task === "cleanup") {
        var j = parseJSON(text);
        if (!j) S.ai.chat.push({ role: "ai", text: "I couldn't read the AI's suggestions this time. Try again.", err: true });
        else UI.proposal = { summary: j.summary || "", changes: sanitizeChanges(j.changes) };
      } else S.ai.chat.push({ role: "ai", text: text });
    }).catch(function (e) { S.ai.chat.push({ role: "ai", text: e.message || String(e), err: true }); })
      .then(function () { UI.coachBusy = false; S.ai.chat = S.ai.chat.slice(-30); save(); if (document.querySelector("#sheet-root .sheet.full #chat")) coachSheet(); });
  }
  function applyFixes() {
    var P = UI.proposal; if (!P) return;
    var picked = Array.prototype.slice.call(document.querySelectorAll("#sheet-root [data-pi]")).filter(function (x) { return x.checked; }).map(function (x) { return P.changes[+x.dataset.pi]; });
    if (!picked.length) { toast("Nothing checked"); return; }
    var before = JSON.stringify(S.entries);
    picked.forEach(function (c) {
      if (c.action === "delete") S.entries = S.entries.filter(function (e) { return e.id !== c.id; });
      else { var e = S.entries.find(function (x) { return x.id === c.id; }); if (e) Object.assign(e, c.set); }
    });
    S.ai.chat.push({ role: "ai", text: "Applied " + picked.length + " fix" + (picked.length > 1 ? "es" : "") + " you approved." });
    UI.proposal = null; save(); coachSheet(); render();
    toast("Applied " + picked.length + " fix" + (picked.length > 1 ? "es" : ""), function () { S.entries = JSON.parse(before); save(); render(); if (document.querySelector("#sheet-root .sheet.full #chat")) coachSheet(); });
  }

  /* ---------- Notes ---------- */
  var NOTE_TEMPLATES = {
    blank: { title: "", body: "<p><br></p>" },
    restock: { title: "Restock list", body: '<h2>Next store run</h2><ul class="check"><li>12-pack</li><li>Ice</li><li>Small bills for change</li></ul><p>Budget:&nbsp;</p>' },
    customers: { title: "Customer notes", body: "<h2>Regulars</h2><ul><li>Name — what they like, when they buy</li></ul><h2>Special orders</h2><ul><li></li></ul>" },
    ideas: { title: "Ideas", body: "<h2>New things to sell</h2><ul><li></li></ul><h2>Ways to get more customers</h2><ul><li></li></ul>" },
    prices: { title: "Prices", body: "<h2>What it costs me</h2><ul><li>Item — cost each</li></ul><h2>What I charge</h2><ul><li>Item — price</li></ul><h2>Deals</h2><ul><li>2 for $3</li></ul>" }
  };
  function noteById(id) { return S.notes.find(function (n) { return n.id === id; }); }
  function canAddNote() { return has("notes") || S.notes.length < C.FREE_LIMITS.notes; }
  // Keep only safe formatting tags from the editor.
  function cleanHTML(html) {
    var t = document.createElement("template"); t.innerHTML = html || "";
    var ALLOW = { H2: 1, H3: 1, P: 1, DIV: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, UL: 1, OL: 1, LI: 1 };
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { c.remove(); return; }
        if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|SVG|LINK|META|VIDEO|AUDIO|FORM|INPUT|BUTTON|TEXTAREA|SELECT)$/.test(c.tagName)) { c.remove(); return; }
        walk(c);
        if (!ALLOW[c.tagName]) { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.remove(); return; }
        var keep = c.tagName === "UL" && c.classList.contains("check"), done = c.tagName === "LI" && c.getAttribute("data-done") === "true";
        Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
        if (keep) c.className = "check"; if (done) c.setAttribute("data-done", "true");
      });
    })(t.content);
    return t.innerHTML;
  }
  // Plain text version (for previews, search, AI and export).
  function noteText(html) {
    var t = document.createElement("template"); t.innerHTML = html || ""; var out = [];
    function lines(el) {
      Array.prototype.forEach.call(el.childNodes, function (c) {
        if (c.nodeType === 3) { if (c.textContent.trim()) out.push(c.textContent.trim()); return; }
        if (c.nodeType !== 1) return;
        if (c.tagName === "UL" || c.tagName === "OL") {
          var chk = c.classList.contains("check");
          Array.prototype.forEach.call(c.children, function (li, i) { var tx = li.textContent.trim(); if (!tx) return; out.push((chk ? (li.getAttribute("data-done") === "true" ? "- [x] " : "- [ ] ") : c.tagName === "OL" ? (i + 1) + ". " : "- ") + tx); });
        } else if (/^H[1-6]$/.test(c.tagName)) { if (c.textContent.trim()) out.push("## " + c.textContent.trim()); }
        else if (c.tagName === "DIV" && c.querySelector("ul,ol,h2,h3,p,div")) lines(c);
        else if (c.textContent.trim()) out.push(c.textContent.trim());
      });
    }
    lines(t.content); return out.join("\n");
  }
  // AI/markdown-ish text -> note HTML.
  function textToNoteHTML(text) {
    var out = "", list = null;
    function inl(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<i>$2</i>"); }
    function close() { if (list) { out += "</ul>"; list = null; } }
    String(text || "").replace(/\r/g, "").split("\n").forEach(function (l) {
      var m;
      if (!l.trim()) { close(); return; }
      if ((m = l.match(/^\s*#{1,4}\s+(.*)$/))) { close(); out += "<h2>" + inl(m[1]) + "</h2>"; return; }
      if ((m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+\[( |x|X)\]\s*(.*)$/))) { if (list !== "check") { close(); out += '<ul class="check">'; list = "check"; } out += "<li" + (m[1].trim() ? ' data-done="true"' : "") + ">" + inl(m[2]) + "</li>"; return; }
      if ((m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/))) { if (list !== "ul") { close(); out += "<ul>"; list = "ul"; } out += "<li>" + inl(m[1]) + "</li>"; return; }
      close(); out += "<p>" + inl(l.trim()) + "</p>";
    });
    close(); return cleanHTML(out);
  }
  function notePreview(n) { var t = noteText(n.body).replace(/^## /gm, "").replace(/^- (\[.\] )?/gm, "").replace(/\n+/g, " · "); return t.slice(0, 90) || "Empty note"; }
  function sortedNotes(q) {
    q = (q || "").toLowerCase().trim();
    return S.notes.filter(function (n) { return !q || ((n.title || "") + " " + noteText(n.body)).toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updated - a.updated; });
  }
  function notesListHTML(q) {
    var list = sortedNotes(q);
    if (!S.notes.length) return emptyState(I.note, "No notes yet", "Jot down restock lists, customer orders, prices and ideas.");
    if (!list.length) return '<p class="muted center" style="padding:18px 0">No notes match “' + esc(q) + "”.</p>";
    return '<div class="list">' + list.map(function (n) {
      var h = n.hustleId && S.hustles.find(function (x) { return x.id === n.hustleId; });
      return '<button class="row note-row" data-act="note-open" data-id="' + n.id + '"' + (n.id === UI.noteSel ? ' aria-current="true"' : "") + '><div class="ic' + (n.pinned ? " sale" : "") + '">' + (n.pinned ? I.pin : I.note) + '</div><div class="main"><div class="t">' + esc(n.title || "Untitled") + '</div><div class="s note-prev">' + esc(notePreview(n)) + '</div><div class="s">' + esc(when(n.updated)) + (h ? " · " + esc(h.name) : "") + (n.aiShare && has("noteai") ? " · AI can read" : "") + "</div></div></button>";
    }).join("") + "</div>";
  }
  function notesSheet() {
    if (wide()) return notesDesk(null);
    UI.noteId = null; UI.noteSel = null;
    var limitTxt = has("notes") ? "" : '<p class="fine" style="text-align:left;margin:0 4px 10px">' + S.notes.length + " of " + C.FREE_LIMITS.notes + ' free notes used · <button class="link" style="min-height:0;padding:0;font-size:12px" data-act="plans" data-why="notes">Unlimited with Plus</button></p>';
    openSheet(head("Notes") +
      '<div class="search"><span>' + I.search + '</span><input name="nsearch" type="search" placeholder="Search notes" autocomplete="off" value="' + esc(UI.noteQ || "") + '"></div>' + limitTxt +
      '<div id="notes-list">' + notesListHTML(UI.noteQ) + "</div>" +
      (S.notes.length && has("csv") ? '<button class="link btn-block" data-act="notes-dl">' + "Download all notes (.txt)</button>" : "") +
      '<div class="composer" style="bottom:calc(-20px - var(--safe-b))"><button class="btn btn-primary" style="flex:1;width:auto" data-act="note-new">' + I.plus + "New note</button></div>", true);
  }
  function newNoteSheet() {
    if (!canAddNote()) return plansSheet("notes");
    var rows = [["blank", I.note, "Blank note", "Start from scratch"], ["restock", I.checks, "Restock list", "A checklist for your next store run"], ["customers", I.people, "Customer notes", "Regulars and special orders"], ["ideas", I.spark, "Ideas", "New things to sell, ways to grow"], ["prices", I.tag, "Prices", "Costs, prices and deals"]];
    openSheet(head("New note") + '<div class="list">' + rows.map(function (r) { return '<button class="row" data-act="note-create" data-t="' + r[0] + '"><div class="ic">' + r[1] + '</div><div class="main"><div class="t">' + r[2] + '</div><div class="s">' + r[3] + "</div></div>" + I.chev.replace("<svg", '<svg class="chev"') + "</button>"; }).join("") + "</div>");
  }
  function createNote(t) {
    if (!canAddNote()) return plansSheet("notes");
    var tp = NOTE_TEMPLATES[t] || NOTE_TEMPLATES.blank, now = Date.now();
    var n = { id: uid(), title: tp.title, body: tp.body, pinned: false, hustleId: null, aiShare: false, created: now, updated: now };
    S.notes.push(n); save(); noteEditor(n.id, !tp.title);
  }
  function notesListPane() {
    var limitTxt = has("notes") ? "" : '<p class="fine" style="text-align:left;margin:0 4px 10px">' + S.notes.length + " of " + C.FREE_LIMITS.notes + ' free notes used · <button class="link" style="min-height:0;padding:0;font-size:12px" data-act="plans" data-why="notes">Unlimited with Plus</button></p>';
    return '<aside class="n-list"><div class="sheet-head"><h3>Notes</h3><button class="btn btn-primary n-new" data-act="note-new">' + I.plus + "New note</button></div>" +
      '<div class="search"><span>' + I.search + '</span><input name="nsearch" type="search" placeholder="Search notes  ( / )" autocomplete="off" value="' + esc(UI.noteQ || "") + '"></div>' + limitTxt +
      '<div id="notes-list">' + notesListHTML(UI.noteQ) + "</div>" +
      (S.notes.length && has("csv") ? '<button class="link btn-block" data-act="notes-dl">Download all notes (.txt)</button>' : "") + "</aside>";
  }
  // Desktop: one dialog with the list on the left and the editor on the right.
  function notesDesk(id, focusTitle) {
    var n = id && noteById(id);
    closeSheet(true); UI.noteAI = null; UI.noteSel = n ? n.id : null;
    var right = n ? noteEdHTML(n, focusTitle, true) : '<div class="n-empty">' + emptyState(I.note, S.notes.length ? "Pick a note" : "No notes yet", S.notes.length ? "Choose a note on the left, or make a new one." : "Jot down restock lists, customer orders, prices and ideas.") + "</div>";
    openSheet('<div class="notes2">' + notesListPane() + '<section class="n-ed">' + right + '<button class="icon-btn n-close" data-act="close" aria-label="Close notes">' + I.close + "</button></section></div>", true, "wide");
    if (n) { UI.noteId = n.id; try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {} }
    else UI.noteId = null;
    if (app.querySelector(".tabbar")) render();
  }
  function noteEditor(id, focusTitle) {
    if (wide()) return notesDesk(id, focusTitle);
    var n = noteById(id); if (!n) return notesSheet();
    closeSheet(true); UI.noteAI = null;
    openSheet(noteEdHTML(n, focusTitle, false), true);
    UI.noteId = id;
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}
  }
  function noteEdHTML(n, focusTitle, desk) {
    var hopts = [["", "General"]].concat(S.hustles.map(function (h) { return [h.id, h.name]; }));
    var aiOn = has("noteai");
    return ('<div class="note-ed"><div class="sheet-head">' + (desk ? '<span></span>' : '<button class="icon-btn" data-act="notes" aria-label="Back to notes">' + I.back + "</button>") + '<div style="display:flex;gap:8px"><button class="icon-btn' + (n.pinned ? " on" : "") + '" data-act="note-pin" aria-label="' + (n.pinned ? "Unpin" : "Pin") + '" aria-pressed="' + !!n.pinned + '">' + I.pin + '</button><button class="icon-btn" data-act="note-del" aria-label="Delete note">' + I.trash + "</button></div></div>" +
      '<input class="note-title" name="ntitle" placeholder="Title" value="' + esc(n.title) + '" autocomplete="off"' + (focusTitle ? " autofocus" : "") + ">" +
      '<div class="note-meta"><span class="muted" id="note-saved">Saved · ' + esc(when(n.updated)) + "</span></div>" +
      (S.hustles.length > 1 ? '<div class="note-hustle">' + chips("nhustle", hopts, n.hustleId || "") + "</div>" : "") +
      '<div class="note-body" id="note-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" spellcheck="true">' + cleanHTML(n.body) + "</div>" +
      (aiOn ? '<label class="note-share"><input type="checkbox" id="note-share"' + (n.aiShare ? " checked" : "") + "> Let AI Coach read this note</label>" : "") +
      '<div id="note-ai"></div>' +
      '<div class="note-toolbar" role="toolbar" aria-label="Formatting">' +
      '<button data-fmt="h" aria-label="Heading">' + I.heading + '</button><button data-fmt="b" aria-label="Bold">' + I.bold + '</button><button data-fmt="i" aria-label="Italic">' + I.italic + '</button><button data-fmt="ul" aria-label="Bullet list">' + I.bullets + '</button><button data-fmt="check" aria-label="Checklist">' + I.checks + "</button>" +
      '<button class="ask-ai" data-act="note-ai-menu">' + I.spark + "<span>Ask AI</span>" + (aiOn ? "" : I.lock.replace("<svg", '<svg class="lk"')) + "</button></div></div>");
  }
  var noteTimer;
  function flushNote(leaving) {
    clearTimeout(noteTimer);
    var n = noteById(UI.noteId), body = document.getElementById("note-body"), ti = document.querySelector('#sheet-root [name="ntitle"]');
    if (!n) { UI.noteId = null; return; }
    if (body && ti) {
      var nb = cleanHTML(body.innerHTML), nt = ti.value.trim().slice(0, 120);
      if (nb !== n.body || nt !== n.title) { n.body = nb; n.title = nt; n.updated = Date.now(); save(); var s = document.getElementById("note-saved"); if (s) s.textContent = "Saved · " + when(n.updated); }
    }
    if (leaving) {
      if (!n.title && !noteText(n.body).trim()) { S.notes = S.notes.filter(function (x) { return x.id !== n.id; }); save(); }
      UI.noteId = null; UI.noteAI = null;
    }
  }
  function scheduleNoteSave() { clearTimeout(noteTimer); var s = document.getElementById("note-saved"); if (s) s.textContent = "Saving…"; noteTimer = setTimeout(function () { flushNote(false); }, 400); }
  function closestIn(node, sel, root) { while (node && node !== root) { if (node.nodeType === 1 && node.matches(sel)) return node; node = node.parentNode; } return null; }
  function formatNote(f) {
    var body = document.getElementById("note-body"); if (!body) return;
    if (!body.contains(document.getSelection().anchorNode)) { body.focus(); var r = document.createRange(); r.selectNodeContents(body); r.collapse(false); var sel = document.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    var at = document.getSelection().anchorNode;
    if (f === "b") document.execCommand("bold");
    else if (f === "i") document.execCommand("italic");
    else if (f === "h") document.execCommand("formatBlock", false, closestIn(at, "h2", body) ? "p" : "h2");
    else if (f === "ul") {
      var ul0 = closestIn(at, "ul", body);
      if (ul0 && ul0.classList.contains("check")) ul0.classList.remove("check"); else document.execCommand("insertUnorderedList");
    } else if (f === "check") {
      var ul = closestIn(at, "ul", body);
      if (ul && ul.classList.contains("check")) document.execCommand("insertUnorderedList");
      else if (ul) ul.classList.add("check");
      else { document.execCommand("insertUnorderedList"); var u2 = closestIn(document.getSelection().anchorNode, "ul", body); if (u2) u2.classList.add("check"); }
    }
    buzz(); scheduleNoteSave();
  }
  function exportNotes() {
    var txt = sortedNotes("").map(function (n) { return "# " + (n.title || "Untitled") + "\n(" + new Date(n.updated).toLocaleString() + ")\n\n" + noteText(n.body); }).join("\n\n----------\n\n");
    download("hustle-tracker-notes.txt", txt, "text/plain"); toast("Notes downloaded");
  }
  /* Notes + your own AI (Pro). Output is only a preview until the user taps Replace / Insert. */
  var NOTE_TASKS = {
    improve: ["Improve writing", "Rewrite this note so it is clearer and better written. Keep the same meaning, facts, structure and roughly the same length, in the user's own voice. Reply with only the rewritten note."],
    summarize: ["Summarize", "Summarize this note in 3 to 5 short bullet points. Reply with only the bullets."],
    checklist: ["Turn into checklist", "Turn this note into a to-do checklist. Reply with only the checklist, one item per line, each line starting with '- [ ] '."],
    brainstorm: ["Brainstorm ideas", "Brainstorm 5 to 8 fresh, practical, age-appropriate ideas that build on this note for the user's side hustle. Reply with only the ideas as '- ' bullets."],
    "continue": ["Continue writing", "Continue writing this note from where it ends, in the same style. Add 2 to 4 sentences or bullets. Reply with only the new text to add, without repeating the note."]
  };
  function noteSys(n) {
    return "You are the writing helper inside the Hustle Tracker app, helping a kid, teen or small seller with notes about their side hustle. Use plain words, keep it safe and age-appropriate, and never invent facts or numbers that aren't in the note or data. " +
      "Format with '## ' for headings, '- ' for bullets and '- [ ] ' for checklist items. No intro or outro text.\n\nNote title: " + (n.title || "Untitled") + "\nNote:\n" + (noteText(n.body) || "(empty)") +
      "\n\nFor context only, the user's hustle data (JSON):\n" + aiContext(true);
  }
  function mockNoteAI(t) {
    var n = noteById(UI.noteId) || { title: "", body: "" }, lines = noteText(n.body).split("\n").map(function (l) { return l.replace(/^## |^- (\[.\] )?|^\d+\. /, "").trim(); }).filter(Boolean);
    if (t === "checklist") return lines.map(function (l) { return "- [ ] " + l; }).join("\n") || "- [ ] Add your first item";
    if (t === "summarize") return "- (Demo AI) " + (n.title || "This note") + " has " + lines.length + " points.\n- Main point: " + (lines[0] || "nothing yet");
    if (t === "brainstorm") return "- (Demo AI) Sell a 2-for-$3 deal\n- Add a cold snack to go with drinks\n- Make a price sign with a QR code\n- Ask regulars what they want next";
    if (t === "continue") return "(Demo AI) Next, check what sold out fastest and buy a little extra of it.";
    return "## " + (n.title || "Note") + "\n" + lines.map(function (l) { return "- (Demo AI) " + l.charAt(0).toUpperCase() + l.slice(1); }).join("\n");
  }
  function noteAIRender() {
    var box = document.getElementById("note-ai"); if (!box) return;
    var A2 = UI.noteAI;
    if (!A2) { box.innerHTML = ""; return; }
    if (A2.state === "menu") {
      box.innerHTML = '<div class="card ai-menu"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Ask AI about this note</h2><button class="icon-btn" style="width:36px;height:36px;box-shadow:none" data-act="note-ai-discard" aria-label="Close">' + I.close + '</button></div><p class="muted" style="font-size:13px;margin:6px 0 10px">Sends this note to ' + esc(S.demo.aiMock ? "the demo AI" : AIP[S.ai.provider].label) + " with your key. Nothing changes until you tap Replace or Insert.</p>" +
        '<div class="chips">' + Object.keys(NOTE_TASKS).map(function (k) { return '<button class="chip" data-act="note-ai-run" data-t="' + k + '">' + NOTE_TASKS[k][0] + "</button>"; }).join("") + "</div></div>";
    } else if (A2.state === "busy") {
      box.innerHTML = '<div class="card ai-preview"><h2>' + esc(NOTE_TASKS[A2.task][0]) + '…</h2><div class="bubble ai typing" style="background:var(--surface-2)"><i></i><i></i><i></i></div></div>';
    } else if (A2.state === "error") {
      box.innerHTML = '<div class="banner">' + I.alert + "<span>" + esc(A2.msg) + '</span></div><div class="actions" style="display:flex;gap:8px;margin-bottom:12px"><button class="btn btn-plain" style="flex:1" data-act="note-ai-menu">Try again</button><button class="btn btn-plain" style="flex:1" data-act="note-ai-discard">Close</button></div>';
    } else if (A2.state === "setup") {
      box.innerHTML = '<div class="card ai-menu"><b>Connect your own AI first</b><p class="muted" style="font-size:14px;margin:6px 0 12px">Paste a free Google Gemini key (or OpenAI / Anthropic). It stays on this phone.</p><button class="btn btn-primary btn-block" data-act="ai-setup">Set up AI</button></div>';
    } else if (A2.state === "preview") {
      var primaryInsert = A2.task === "summarize" || A2.task === "brainstorm" || A2.task === "continue";
      box.innerHTML = '<div class="card ai-preview"><h2>AI suggestion · ' + esc(NOTE_TASKS[A2.task][0]) + '</h2><div class="note-body preview">' + A2.html + "</div>" +
        '<div class="ai-actions"><button class="btn ' + (primaryInsert ? "btn-tonal" : "btn-primary") + '" data-act="note-ai-replace">Replace</button><button class="btn ' + (primaryInsert ? "btn-primary" : "btn-tonal") + '" data-act="note-ai-insert">Insert below</button><button class="btn btn-plain" data-act="note-ai-discard">Discard</button></div>' +
        '<p class="fine" style="margin:8px 0 0">AI can make mistakes — check it before you use it.</p></div>';
    }
    box.scrollIntoView({ block: "nearest" });
  }
  function runNoteAI(t) {
    var n = noteById(UI.noteId); if (!n) return;
    flushNote(false);
    UI.noteAI = { state: "busy", task: t }; noteAIRender();
    var id = n.id;
    callAI("note-" + t, [{ role: "user", text: NOTE_TASKS[t][1] }], noteSys(n)).then(function (text) {
      if (UI.noteId !== id) return;
      text = String(text).replace(/^```[a-z]*\n?|```$/gm, "").trim();
      UI.noteAI = { state: "preview", task: t, html: textToNoteHTML(text) }; noteAIRender();
    }).catch(function (e) { if (UI.noteId !== id) return; UI.noteAI = { state: "error", task: t, msg: e.message || String(e) }; noteAIRender(); });
  }
  function applyNoteAI(mode) {
    var n = noteById(UI.noteId), body = document.getElementById("note-body"), P = UI.noteAI; if (!n || !body || !P || P.state !== "preview") return;
    var before = n.body;
    body.innerHTML = mode === "replace" ? P.html : cleanHTML(body.innerHTML) + P.html;
    UI.noteAI = null; noteAIRender(); flushNote(false);
    var id = n.id;
    toast(mode === "replace" ? "Note replaced" : "Added to your note", function () { var m = noteById(id); if (!m) return; m.body = before; m.updated = Date.now(); save(); var b = document.getElementById("note-body"); if (b && UI.noteId === id) b.innerHTML = before; });
  }

  /* ---------- Actions ---------- */
  function addEntry(e) { e.id = uid(); e.hustleId = hustle().id; e.ts = e.ts || Date.now(); S.entries.push(e); save(); return e; }
  function removeEntry(id) { S.entries = S.entries.filter(function (e) { return e.id !== id; }); save(); }
  function popHero() { var el = document.getElementById("hero-num"); if (el) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } }
  /* ---------- Auth flows ---------- */
  function busy(on, label) { var b = document.getElementById("auth-go"); if (b) { if (on) { b.dataset.t = b.textContent; b.disabled = true; b.textContent = label; } else { b.disabled = false; if (b.dataset.t) b.textContent = b.dataset.t; } } }
  function fail(msg) { var e = new Error(msg); e.user = true; return e; }
  function unsyncedOther(vt, u) {
    if (!vt) return null;
    var mine = vt.user ? vt.user === u : normUser(vt.name) === u;
    return !mine && (!vt.srv || vt.dirty) ? (vt.user || vt.name || "another account") : null;
  }
  function startSession(o) {
    V.key = o.key; V.salt = o.salt; V.iter = o.iter; V.user = o.user || null; V.name = o.name || o.user || ""; V.auth = o.auth || null;
    V.srv = !!o.srv; V.ver = o.ver || 0; V.dirty = !!o.dirty; V.needClaim = false; V.claimMsg = ""; V.claimTry = "";
    if (V.user) localStorage.setItem(LKEY, V.user);
    UI.tab = "home"; UI.onbStep = 0; UI.authMode = null;
  }
  async function authCreate() {
    var u = normUser(val("a-name")), p = val("a-pw"), p2 = val("a-pw2");
    if (!u) return toast("Pick a username");
    if (!validUser(u)) return toast("Username: 3–24 letters, numbers, _ . or -");
    if (p.length < 6) return toast("Password needs at least 6 characters");
    if (p !== p2) return toast("Passwords don't match");
    var other = unsyncedOther(vault(), u);
    if (other) return toast("This device has changes for " + other + " that aren't saved online yet. Log in as " + other + " first.");
    if (!navigator.onLine) return toast("You need internet to create an account");
    busy(true, "Creating…");
    try {
      var salt = crypto.getRandomValues(new Uint8Array(16)), old = null;
      try { old = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
      var key = await deriveKey(p, salt, ITER), auth = await deriveAuth(p, u);
      var start = Object.assign(defaults(), old && old.hustles ? old : {}); start.demo = defaults().demo;
      var snap = serverForm(start), e = await encObj(key, snap);
      var res = await rpc("ht_create", { p_user: u, p_auth: auth, p_salt: b64(salt), p_iter: ITER, p_iv: e.iv, p_ct: e.ct });
      if (!res || !res.ok) throw fail(res && res.error === "taken" ? "That username is taken" : "Couldn't create the account. Try again.");
      normalize(start);
      startSession({ key: key, salt: salt, iter: ITER, user: u, auth: auth, srv: true, ver: res.version });
      await setBase(snap); await persist();
      localStorage.removeItem(KEY); savePrefs(); setStatus("synced"); render(); toast("Account created"); recheckLicense();
    } catch (err) {
      busy(false); toast(err.user ? err.message : "You need internet to create an account");
    }
  }
  async function authLogin() {
    var u = normUser(val("a-name")), p = val("a-pw");
    if (!u) return toast("Enter your username");
    if (!p) return toast("Enter your password");
    var vt = vault(), mine = vt && (vt.user ? vt.user === u : normUser(vt.name) === u);
    busy(true, "Logging in…");
    try {
      if (mine && !vt.srv) {                         // account made before sync (v1.2.x): open locally, then move it online
        var r0; try { r0 = await openVault(p); } catch (e) { throw fail("Wrong username or password"); }
        normalize(r0.data);
        startSession({ key: r0.key, salt: r0.salt, iter: r0.iter, name: vt.name, srv: false });
        V.pendingPw = p; savePrefs(); render(); recheckLicense();
        if (validUser(u)) migrate(u); else { V.needClaim = true; render(); }
        return;
      }
      var other = unsyncedOther(vt, u);
      if (other) throw fail("This device has changes for " + other + " that aren't saved online yet. Log in as " + other + " first.");
      if (!validUser(u)) throw fail("Wrong username or password");
      var sr, online = navigator.onLine;
      if (online) { try { sr = await rpc("ht_salt", { p_user: u }); } catch (e) { online = false; } }
      if (!online) {
        if (!mine) throw fail("You need internet to log in on a new device");
        var r1; try { r1 = await openVault(p); } catch (e) { throw fail("Wrong username or password"); }
        normalize(r1.data);
        startSession({ key: r1.key, salt: r1.salt, iter: r1.iter, user: u, auth: await deriveAuth(p, u), srv: true, ver: vt.ver, dirty: vt.dirty });
        if (r1.base) V.base = r1.base, V.baseRec = { iv: vt.biv, ct: vt.bct };
        savePrefs(); setStatus("offline"); render(); recheckLicense();
        return;
      }
      if (!sr) throw fail("Wrong username or password");
      var auth = await deriveAuth(p, u), g = await rpc("ht_get", { p_user: u, p_auth: auth });
      if (!g || !g.ok) throw fail(g && g.error === "locked" ? "Too many tries. Wait 15 minutes and try again." : "Wrong username or password");
      var salt = unb64(g.salt), key = await deriveKey(p, salt, g.iter), remote = await decObj(key, g.iv, g.ct);
      var local = null, base = null;
      if (mine) {                                     // this device has a cached copy: keep the AI key and any unsynced changes
        try { local = await decObj(key, vt.iv, vt.ct); } catch (e) { try { local = (await openVault(p)).data; } catch (e2) { localStorage.setItem("ht:vault-old", JSON.stringify(vt)); } }
        if (local && vt.biv) { try { base = await decObj(key, vt.biv, vt.bct); } catch (e) {} }
      }
      var dirty = !!(mine && vt.dirty && local);
      var data = dirty ? mergeState(base || {}, serverForm(local), remote) : remote;
      normalize(keepLocal(data, local));
      if (Object.prototype.hasOwnProperty.call(g, "comp")) S.comp = g.comp === "pro" || g.comp === "plus" ? g.comp : null;
      startSession({ key: key, salt: salt, iter: g.iter, user: u, auth: auth, srv: true, ver: g.version, dirty: dirty });
      await setBase(remote); await persist();
      savePrefs(); setStatus("synced"); render(); recheckLicense();
      if (dirty) syncNow();
    } catch (err) {
      busy(false);
      var f = document.getElementById("f-a-pw"); if (f && err.user && /password/.test(err.message)) { f.value = ""; f.focus(); }
      toast(err.user ? err.message : "Couldn't log in. Check your internet and try again.");
    }
  }
  async function migrate(cand) {
    if (plain || !V.key || V.srv || !V.pendingPw) return;
    var u = cand || normUser(V.name);
    if (!validUser(u)) { V.needClaim = true; V.claimMsg = ""; render(); return; }
    if (!navigator.onLine) { V.needClaim = false; setStatus("offline"); render(); toast("You're offline — your account will move online when you're back"); return; }
    busy(true, "Saving…");
    try {
      var auth = await deriveAuth(V.pendingPw, u), snap = serverForm(S), e = await encObj(V.key, snap);
      var res = await rpc("ht_create", { p_user: u, p_auth: auth, p_salt: b64(V.salt), p_iter: V.iter, p_iv: e.iv, p_ct: e.ct });
      if (!res || !res.ok) {
        V.needClaim = true; V.claimTry = u;
        V.claimMsg = res && res.error === "taken" ? "“" + u + "” is taken — pick another." : "Couldn't save it. Try again.";
        render(); return;
      }
      V.user = u; V.name = u; V.auth = auth; V.srv = true; V.ver = res.version; V.dirty = false; V.needClaim = false; V.claimMsg = ""; V.pendingPw = null;
      localStorage.setItem(LKEY, u);
      await setBase(snap); await persist();
      setStatus("synced"); render(); toast("Your account is saved online — log in anywhere as " + u);
    } catch (err) {
      V.needClaim = false; setStatus("offline"); render(); toast("Couldn't reach the server. Your data is safe on this device.");
    }
  }
  async function changePassword(o, n1, n2) {
    if (n1.length < 6) return toast("New password needs at least 6 characters");
    if (n1 !== n2) return toast("New passwords don't match");
    try {
      if (!V.srv) {                                   // not online yet: re-encrypt locally only
        await V.queue; await openVault(o).catch(function () { throw fail("Current password is wrong"); });
        var s0 = crypto.getRandomValues(new Uint8Array(16)); V.key = await deriveKey(n1, s0, ITER); V.salt = s0; V.iter = ITER; V.pendingPw = n1;
        await persist(); closeSheet(); toast("Password changed"); return;
      }
      var oldAuth = await deriveAuth(o, V.user);
      if (oldAuth !== V.auth) throw fail("Current password is wrong");
      if (!navigator.onLine) throw fail("You need internet to change your password");
      await syncNow();
      var salt = crypto.getRandomValues(new Uint8Array(16)), key = await deriveKey(n1, salt, ITER), auth = await deriveAuth(n1, V.user);
      var snap = serverForm(S), e = await encObj(key, snap);
      var res = await rpc("ht_chpw", { p_user: V.user, p_auth: oldAuth, p_new_auth: auth, p_salt: b64(salt), p_iter: ITER, p_iv: e.iv, p_ct: e.ct });
      if (!res || !res.ok) throw fail(res && res.error === "locked" ? "Too many tries. Wait 15 minutes." : "Current password is wrong");
      V.key = key; V.salt = salt; V.iter = ITER; V.auth = auth; V.ver = res.version; V.dirty = false;
      await setBase(snap); await persist();
      closeSheet(); setStatus("synced"); toast("Password changed");
    } catch (err) { toast(err.user ? err.message : "Couldn't reach the server. Try again."); }
  }
  async function deleteAccount(pw) {
    if (!pw) return toast("Type your password");
    try {
      if (V.srv) {
        var auth = await deriveAuth(pw, V.user);
        if (auth !== V.auth) throw fail("Wrong password");
        if (!navigator.onLine) throw fail("You need internet to delete your account");
        var res = await rpc("ht_delete", { p_user: V.user, p_auth: auth });
        if (!res || !res.ok) throw fail("Wrong password");
      } else {
        await openVault(pw).catch(function () { throw fail("Wrong password"); });
      }
      clearTimeout(V.pt);
      localStorage.removeItem(VKEY); localStorage.removeItem(LKEY); localStorage.removeItem(KEY);
      V = freshV(); normalize({}); UI.authMode = "create"; UI.tab = "home"; closeSheet(); render(); toast("Account deleted");
    } catch (err) { toast(err.user ? err.message : "Couldn't reach the server. Try again."); }
  }

  var NEEDS_HUSTLE = ["sold1", "sale", "save-sale", "expense", "save-expense", "used", "gift", "iou", "ious", "helper", "product", "save-product", "del-product", "rename-hustle", "hustles", "coach", "coach-task", "csv"];
  var secretTaps = 0, secretTimer;

  var A = {
    close: function () { closeSheet(); },
    tab: function (d) { UI.tab = d.tab; closeSheet(); render(); window.scrollTo(0, 0); },
    period: function (d) { UI.period = d.v; render(); },
    chartmode: function (d) { UI.chart = d.v; render(); },
    "auth-mode": function (d) { UI.authMode = d.m; render(); },
    "auth-create": function () { authCreate(); },
    "auth-login": function () { authLogin(); },
    "auth-forgot": function () {
      openSheet(head("Forgot your password?", "Your data is encrypted with your password before it's saved — even on our server — so nobody can reset it. That's what keeps it private.") +
        '<p class="muted" style="font-size:14px">If you can\'t remember it, you can erase the copy on this device and start fresh. Your old account stays on the server, locked, and nobody can open it. Your paid plan isn\'t lost: just paste your license key again.</p>' +
        '<div class="actions"><button class="btn btn-plain" data-act="close">Keep trying</button><button class="btn btn-danger" data-act="auth-erase">Erase this device\'s copy</button></div>');
    },
    "auth-erase": function () { localStorage.removeItem(VKEY); localStorage.removeItem(KEY); localStorage.removeItem(LKEY); V = freshV(); normalize({}); UI.authMode = "create"; closeSheet(); render(); toast("Erased from this device"); },
    logout: function () {
      if (plain) return;
      if (UI.noteId) flushNote(false);
      var p = V.srv && V.dirty && navigator.onLine ? Promise.race([syncNow(), new Promise(function (r) { setTimeout(r, 5000); })]) : Promise.resolve();
      p.then(function () { return V.queue; }).then(function () {
        var nm = V.user || V.name; V = freshV(); normalize({}); V.name = nm; closeSheet(); UI.tab = "home"; UI.onbStep = 0; UI.authMode = "login"; render(); toast("Logged out");
      });
    },
    sync: function () { if (!V.srv) { if (V.pendingPw) { V.needClaim = !validUser(normUser(V.name)); if (V.needClaim) render(); else migrate(); } else toast("Log out and log in again to finish saving online"); return; } if (!navigator.onLine) return toast("You're offline — it'll sync when you're back online"); setStatus("pending"); syncNow().then(function () { if (V.st.s === "synced") toast("Synced"); }); },
    "claim-save": function () {
      var u = normUser(val("a-claim"));
      if (!validUser(u)) return toast("Username: 3–24 letters, numbers, _ . or -");
      V.claimTry = u; migrate(u);
    },
    "claim-later": function () { V.needClaim = false; render(); toast("Your data is saved on this device. Finish from More > Sync."); },
    chpw: function () {
      openSheet(head("Change password", "Your data gets re-encrypted with the new password on every device you log in to.") +
        pwField("c-old", "Current password", "current-password") + pwField("c-new", "New password", "new-password") + pwField("c-new2", "Confirm new password", "new-password") +
        '<div class="actions"><button class="btn btn-plain" data-act="close">Cancel</button><button class="btn btn-primary" data-act="chpw-save">Save</button></div>');
    },
    "chpw-save": function () { changePassword(sheetVal("c-old"), sheetVal("c-new"), sheetVal("c-new2")); },
    delacct: function () {
      openSheet(head("Delete account?", "This deletes your account and all its data from our server and from this device. It can't be undone.") +
        pwField("d-pw", "Type your password to confirm", "current-password") +
        '<div class="actions"><button class="btn btn-plain" data-act="close">Keep my account</button><button class="btn btn-danger" data-act="delacct-confirm">Delete account</button></div>');
    },
    "delacct-confirm": function () { deleteAccount(sheetVal("d-pw")); },
    "onb-next": function () { UI.onbStep = 1; render(); setTimeout(function () { var f = document.getElementById("f-o-name"); if (f) f.focus(); }, 50); },
    "onb-back": function () { UI.onbStep = 0; render(); },
    "onb-skip": function () { S.skipped = true; save(); UI.onbStep = 0; UI.tab = "home"; render(); },
    "make-hustle": function () { closeSheet(); UI.onbStep = 1; render(); setTimeout(function () { var f = document.getElementById("f-o-name"); if (f) f.focus(); }, 50); },
    "onb-done": function () {
      var n = val("o-name").trim(), it = val("o-item").trim(), pr = num(val("o-price"));
      if (!n || !it || !(pr > 0)) { toast(!n ? "Give your hustle a name" : !it ? "What do you sell?" : "Enter a price above 0"); return; }
      var h = { id: uid(), name: n, products: [{ id: uid(), name: it, price: r2(pr), initial: null, lowAt: 3 }] };
      S.hustles = [h]; S.activeHustle = h.id; S.onboarded = true; save(); UI.tab = "home"; UI.onbStep = 0; render();
      toast("You're set! Tap “Sold 1” when you make a sale.");
    },
    sold1: function () {
      var p = hustle().products[0]; buzz();
      var e = addEntry({ type: "sale", productId: p.id, qty: 1, amount: p.price, pay: "cash" });
      render(); popHero();
      toast("Sold 1 " + p.name + " · +" + money(p.price), function () { removeEntry(e.id); render(); });
    },
    sale: function () { saleSheet(); },
    "save-sale": function () {
      var q = int(sheetVal("qty")), pr = num(sheetVal("price")), pay = sheetVal("pay"), pid = sheetVal("product");
      if (q < 1) { toast("How many did you sell?"); return; }
      var e = { type: "sale", productId: pid, qty: q, amount: r2(q * pr), pay: pay === "owed" ? "cash" : pay };
      if (pay === "owed") { e.status = "owed"; e.note = sheetVal("who").trim() || "Someone"; }
      addEntry(e); buzz(); closeSheet(); render(); popHero(); toast("Sale logged · +" + money(e.amount));
    },
    expense: function (d) { expenseSheet(d.p); },
    "save-expense": function () {
      var cost = num(sheetVal("cost")); if (!(cost > 0)) { toast("Enter what it cost"); return; }
      var pid = sheetVal("product"), q = pid ? Math.max(0, int(sheetVal("qty"))) : 0;
      addEntry({ type: "expense", productId: pid, qty: q, amount: r2(cost), note: sheetVal("what").trim() || "Restock" });
      closeSheet(); render(); toast("Expense saved" + (q ? " · +" + q + " in stock" : ""));
    },
    used: function () { outSheet("used"); }, gift: function () { outSheet("gift"); },
    "save-out": function (d) {
      var q = int(sheetVal("qty")); if (q < 1) { toast("How many?"); return; }
      addEntry({ type: d.type, productId: sheetVal("product"), qty: q, amount: 0, note: sheetVal("note").trim() });
      closeSheet(); render(); toast(q + " taken out of stock");
    },
    iou: function () { if (!has("ious")) return plansSheet("ious"); iouSheet(); },
    ious: function () { if (!has("ious")) return plansSheet("ious"); iousSheet(); },
    "save-iou": function () {
      var who = sheetVal("who").trim(), q = Math.max(0, int(sheetVal("qty"))), amt = num(sheetVal("amt")), kind = sheetVal("kind");
      if (!who) { toast("Who is it?"); return; }
      addEntry({ type: "sale", productId: sheetVal("product"), qty: q, amount: r2(amt), pay: "cash", status: kind, note: who });
      render(); iousSheet(); toast(kind === "owed" ? who + " owes you " + money(amt) : who + " prepaid " + money(amt));
    },
    settle: function (d) {
      var e = S.entries.find(function (x) { return x.id === d.id; }); if (!e) return;
      var was = e.status; delete e.status; e.ts = was === "owed" ? Date.now() : e.ts; save(); render(); iousSheet();
      toast(was === "owed" ? "Marked paid · +" + money(e.amount) : "Marked given · stock updated");
    },
    entry: function (d) { entrySheet(d.id); },
    "del-entry": function (d) {
      var e = S.entries.find(function (x) { return x.id === d.id; }); removeEntry(d.id); closeSheet(); render();
      toast("Entry deleted", function () { S.entries.push(e); save(); render(); });
    },
    product: function (d) {
      if (!d.id && !has("multi") && hustle().products.length >= C.FREE_LIMITS.products) return plansSheet("multi");
      productSheet(d.id);
    },
    "save-product": function (d) {
      var name = sheetVal("pname").trim(), price = num(sheetVal("pprice")), cnt = sheetVal("pcount").trim(), low = sheetVal("plow").trim();
      if (!name) { toast("Give it a name"); return; }
      var h = hustle(), p = d.id ? product(d.id) : null;
      if (!p) { p = { id: uid(), initial: null }; h.products.push(p); }
      p.name = name; p.price = r2(price); p.lowAt = low === "" ? 3 : Math.max(0, int(low));
      if (cnt !== "") { p.initial = 0; var cur = stockOf(p); p.initial = int(cnt) - cur; }
      else if (stockOf(p) == null) p.initial = null;
      save(); closeSheet(); render(); toast("Saved");
    },
    "del-product": function (d) { var h = hustle(); h.products = h.products.filter(function (p) { return p.id !== d.id; }); save(); closeSheet(); render(); toast("Item removed (its history stays)"); },
    hustles: function () { hustlesSheet(); },
    "pick-hustle": function (d) { S.activeHustle = d.id; save(); closeSheet(); render(); },
    "rename-hustle": function () { var n = sheetVal("rename").trim(); if (n) { hustle().name = n; save(); closeSheet(); render(); toast("Renamed"); } },
    "new-hustle": function () { newHustleSheet(); },
    "save-hustle": function () {
      var n = sheetVal("hn").trim(), it = sheetVal("hi").trim(), pr = num(sheetVal("hp"));
      if (!n || !it) { toast("Fill in the name and what you sell"); return; }
      var h = { id: uid(), name: n, products: [{ id: uid(), name: it, price: r2(pr), initial: null, lowAt: 3 }] };
      S.hustles.push(h); S.activeHustle = h.id; S.onboarded = true; save(); closeSheet(); UI.tab = "home"; render(); toast("New hustle created");
    },
    goal: function () { if (!has("goal")) return plansSheet("goal"); goalSheet(); },
    "save-goal": function () { var n = sheetVal("gname").trim(), t = num(sheetVal("gtarget")); if (!n || !(t > 0)) { toast("Add a name and an amount"); return; } S.goal = { name: n, target: r2(t) }; save(); closeSheet(); render(); toast("Goal saved"); },
    "del-goal": function () { S.goal = null; save(); closeSheet(); render(); },
    support: function () { window.location.href = "mailto:" + C.SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Hustle Tracker help") + "&body=" + encodeURIComponent("\n\n---\nApp version: " + C.APP_VERSION + " · Plan: " + tierLabel(tier())); },
    helper: function () { if (!has("helper")) return plansSheet("helper"); helperSheet(); },
    csv: function () { if (!has("csv")) return plansSheet("csv"); exportCSV(); },
    backup: function () { if (!has("backup")) return plansSheet("backup"); backupSheet(); },
    "backup-dl": function () { backupData(); },
    plans: function (d) { plansSheet(d.why); },
    billing: function (d) { UI.yearly = d.v === "y"; plansSheet(); },
    buy: function (d) {
      if (tier() === d.t) return;
      var url = (C.UPGRADE_URLS && C.UPGRADE_URLS[d.t]) || C.GUMROAD_URL;
      window.open(url, "_blank", "noopener");
      setTimeout(function () { licenseSheet(); }, 300);
    },
    license: function () { licenseSheet(); },
    verify: function () {
      var key = sheetVal("lkey").trim(); if (!key) { toast("Paste your license key"); return; }
      if (!navigator.onLine) { licenseSheet("You're offline. Connect to the internet to unlock."); return; }
      var btn = document.querySelector('[data-act="verify"]'); if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
      var first = !(S.license && S.license.key === key);
      verifyLicense(key, first).then(function (r) {
        S.license = { key: key, valid: r.valid, tier: r.tier || null, message: r.message || "", checkedAt: Date.now(), lastOkAt: r.valid ? Date.now() : 0 };
        save(); render();
        if (r.valid) { closeSheet(); toast("Unlocked " + tierLabel(r.tier) + " — thank you!"); } else licenseSheet();
      }).catch(function () { licenseSheet("Couldn't reach Gumroad. Check your connection and try again."); });
    },
    "remove-license": function () { S.license = null; save(); closeSheet(); render(); toast("License removed from this phone"); },
    appearance: function () { appearanceSheet(); },
    accent: function (d) { S.accent = d.v; save(); applyTheme(); appearanceSheet(); },
    currency: function () { currencySheet(); },
    "save-cur": function () { S.currency = sheetVal("cur") || "$"; save(); closeSheet(); render(); },
    about: function () { aboutSheet(); },
    reset: function () { resetSheet(); },
    "reset-confirm": function () { var lic = S.license; S = defaults(); S.license = lic; save(); closeSheet(); UI = Object.assign(UI, { tab: "home", onbStep: 0 }); render(); toast("All data erased"); },
    secret: function () {
      secretTaps++; clearTimeout(secretTimer); secretTimer = setTimeout(function () { secretTaps = 0; }, 2500);
      if (secretTaps >= 7) { secretTaps = 0; demoSheet(); }
    },
    "save-demo": function () { var t = sheetVal("dtier"); S.demo.on = t !== "off"; if (S.demo.on) S.demo.tier = t; S.demo.aiMock = sheetVal("dmock") === "1"; save(); closeSheet(); render(); toast(S.demo.on ? "Demo: previewing " + tierLabel(t) : "Demo mode off"); },
    sample: function () { sampleData(); save(); closeSheet(); UI.tab = "home"; render(); toast("Sample data loaded"); },
    step: function (d) { var el = document.querySelector('#sheet-root [name="' + d.t + '"]'); if (el) { el.value = Math.max(0, int(el.value) + int(d.d)); updateSaleTotal(); } },
    chip: function (d, el) {
      var wrap = el.parentNode; wrap.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === el); });
      var hidden = wrap.nextElementSibling; if (hidden) hidden.value = d.v;
      if (d.name === "theme") { S.theme = d.v; save(); applyTheme(); }
      if (d.name === "prov") { S.ai.provider = d.v; save(); aiSetupSheet(); }
      if (d.name === "nmode") { S.ai.notesMode = d.v; save(); }
      if (d.name === "nhustle" && UI.noteId) { var nn = noteById(UI.noteId); if (nn) { nn.hustleId = d.v || null; nn.updated = Date.now(); save(); } }
      if (d.name === "product") { var p = product(d.v), pe = document.querySelector('#sheet-root [name="price"]'); if (p && pe) pe.value = p.price.toFixed(2); var am = document.querySelector('#sheet-root [name="amt"]'); if (p && am) am.value = (p.price * Math.max(1, int(sheetVal("qty")))).toFixed(2); }
      updateSaleTotal();
    },
    // AI
    coach: function () { if (!has("ai")) return plansSheet("ai"); coachSheet(); },
    "ai-setup": function () { aiSetupSheet(); },
    "save-ai": function () {
      var k = sheetVal("akey").trim(), m = sheetVal("amodel").trim(), pv = S.ai.provider;
      if (!k) { aiSetupSheet("Paste your API key first."); return; }
      S.ai.keys[pv] = k; if (m && m !== AIP[pv].defaultModel) S.ai.models[pv] = m; else delete S.ai.models[pv];
      save();
      var btn = document.querySelector('[data-act="save-ai"]'); if (btn) { btn.disabled = true; btn.textContent = "Testing your key…"; }
      var mock = S.demo.aiMock; S.demo.aiMock = false;
      callAI("chat", [{ role: "user", text: "Reply with just the word OK." }]).then(function () { S.demo.aiMock = mock; toast("AI connected"); coachSheet(); })
        .catch(function (e) { S.demo.aiMock = mock; aiSetupSheet(e.message); });
    },
    "del-ai": function () { delete S.ai.keys[S.ai.provider]; save(); aiSetupSheet(); toast("Key removed from this phone"); },
    "coach-task": function (d) { runCoach(d.t); },
    ask: function () { var q = sheetVal("ask").trim(); if (q) runCoach("chat", q); },
    "apply-fixes": function () { applyFixes(); },
    "dismiss-fixes": function () { UI.proposal = null; S.ai.chat.push({ role: "ai", text: "OK — no changes made." }); save(); coachSheet(); },
    "clear-chat": function () { S.ai.chat = []; UI.proposal = null; save(); coachSheet(); },
    // Notes
    notes: function () { if (UI.noteId) flushNote(true); notesSheet(); },
    "note-new": function () { newNoteSheet(); },
    "note-create": function (d) { createNote(d.t); },
    "note-open": function (d) { noteEditor(d.id); },
    "note-pin": function (d, el) { var n = noteById(UI.noteId); if (!n) return; n.pinned = !n.pinned; save(); el.classList.toggle("on", n.pinned); el.setAttribute("aria-pressed", n.pinned); toast(n.pinned ? "Pinned to top" : "Unpinned"); },
    "note-del": function () {
      var n = noteById(UI.noteId); if (!n) return; flushNote(false);
      var copy = JSON.parse(JSON.stringify(n));
      S.notes = S.notes.filter(function (x) { return x.id !== n.id; }); UI.noteId = null; save(); notesSheet(); render();
      toast("Note deleted", function () { S.notes.push(copy); save(); if (document.getElementById("notes-list")) notesSheet(); render(); });
    },
    "notes-dl": function () { exportNotes(); },
    "note-ai-menu": function () {
      if (!has("noteai")) { plansSheet("noteai"); return; }
      UI.noteAI = { state: aiReady() ? "menu" : "setup" }; noteAIRender();
    },
    "note-ai-run": function (d) { runNoteAI(d.t); },
    "note-ai-replace": function () { applyNoteAI("replace"); },
    "note-ai-insert": function () { applyNoteAI("insert"); },
    "note-ai-discard": function () { UI.noteAI = null; noteAIRender(); }
  };
  function val(n) { var el = document.querySelector('[name="' + n + '"]'); return el ? el.value : ""; }

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]"); if (!el || el.disabled) return;
    var fn = A[el.dataset.act]; if (!fn) return;
    if (!locked() && !S.hustles.length && NEEDS_HUSTLE.indexOf(el.dataset.act) >= 0) { ev.preventDefault(); toast("Create a hustle first"); A["make-hustle"](); return; }
    ev.preventDefault(); fn(el.dataset, el);
  });
  document.addEventListener("input", function (ev) {
    if (!ev.target.closest("#sheet-root")) return;
    if (ev.target.name === "nsearch") { UI.noteQ = ev.target.value; var nl = document.getElementById("notes-list"); if (nl) nl.innerHTML = notesListHTML(UI.noteQ); return; }
    if (ev.target.id === "note-body" || ev.target.closest("#note-body") || ev.target.name === "ntitle") { scheduleNoteSave(); return; }
    updateSaleTotal(); updateHelper();
  });
  // Formatting toolbar: keep the text selection when tapping a button.
  document.addEventListener("mousedown", function (ev) { if (ev.target.closest(".note-toolbar button")) ev.preventDefault(); });
  document.addEventListener("click", function (ev) {
    var fb = ev.target.closest(".note-toolbar [data-fmt]"); if (fb) { ev.preventDefault(); formatNote(fb.dataset.fmt); return; }
    // Tap the box at the start of a checklist item to tick it.
    var li = ev.target.closest("#note-body ul.check > li");
    if (li && ev.clientX - li.getBoundingClientRect().left < 30) { if (li.getAttribute("data-done") === "true") li.removeAttribute("data-done"); else li.setAttribute("data-done", "true"); buzz(); scheduleNoteSave(); }
  });
  document.addEventListener("change", function (ev) { if (ev.target.id === "note-share") { var n = noteById(UI.noteId); if (n) { n.aiShare = ev.target.checked; save(); toast(n.aiShare ? "AI Coach can read this note" : "AI Coach won't read this note"); } } });
  window.addEventListener("pagehide", function () { if (UI.noteId) flushNote(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && UI.noteId) flushNote(false); });
  document.addEventListener("change", function (ev) { if (ev.target.id === "restore-file" && ev.target.files[0]) restoreData(ev.target.files[0]); if (ev.target.id === "import-file" && ev.target.files[0]) { importData(ev.target.files[0]); ev.target.value = ""; } });
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function focusNoteSearch() { var q = document.querySelector('#sheet-root [name="nsearch"]'); if (q) { q.focus(); q.select(); } }
  document.addEventListener("keydown", function (ev) {
    var t = ev.target, nm = t.name || "";
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === "k" || ev.key === "K")) {
      if (locked() || V.needClaim) return;
      ev.preventDefault();
      if (!document.querySelector('#sheet-root [name="nsearch"]')) A.notes();
      setTimeout(focusNoteSearch, 30); return;
    }
    if (ev.key === "/" && !typing(t) && !ev.ctrlKey && !ev.metaKey && document.querySelector('#sheet-root [name="nsearch"]')) { ev.preventDefault(); focusNoteSearch(); return; }
    if (ev.key === "Escape") {
      if (nm === "nsearch" && t.value) { t.value = ""; UI.noteQ = ""; var nl = document.getElementById("notes-list"); if (nl) nl.innerHTML = notesListHTML(""); return; }
      closeSheet(); return;
    }
    if (ev.key !== "Enter" || ev.shiftKey || ev.isComposing || t.isContentEditable || t.tagName !== "INPUT" || t.type === "checkbox" || t.type === "file") return;
    if (nm === "ask") { ev.preventDefault(); A.ask(); return; }
    if (/^a-/.test(nm)) { ev.preventDefault(); var g = document.getElementById("auth-go"); if (g && !g.disabled) g.click(); return; }
    if (/^o-/.test(nm)) { ev.preventDefault(); var od = document.querySelector('[data-act="onb-done"]'); if (od) od.click(); return; }
    if (nm === "ntitle") { ev.preventDefault(); var nb = document.getElementById("note-body"); if (nb) nb.focus(); return; }
    if (nm === "nsearch") { ev.preventDefault(); var first = document.querySelector("#notes-list .note-row"); if (first) first.click(); return; }
    var root = t.closest("#sheet-root"); if (!root) return;
    var btn = nm === "rename" ? root.querySelector('[data-act="rename-hustle"]') : root.querySelector(".actions .btn-primary:not(:disabled)");
    if (btn) { ev.preventDefault(); btn.click(); }
  });
  function onWide() {
    var open = document.getElementById("sheet-root"), inNotes = open && (open.querySelector(".notes2") || open.querySelector("#notes-list") || open.querySelector(".note-ed"));
    if (inNotes && !locked()) { var id = UI.noteId; if (id) noteEditor(id); else notesSheet(); }
    render();
  }
  if (wq.addEventListener) wq.addEventListener("change", onWide); else if (wq.addListener) wq.addListener(onWide);
  window.addEventListener("online", function () { recheckLicense(); if (V.srv) syncNow(); else if (V.pendingPw && !V.needClaim) migrate(); });
  window.addEventListener("offline", function () { if (V.srv) setStatus("offline"); });
  window.addEventListener("focus", pullSoon);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) pullSoon(); });

  /* ---------- Boot ---------- */
  load();
  var qs = new URLSearchParams(location.search);
  if (qs.get("demo")) { var dt = qs.get("demo"); S.demo.on = dt !== "off"; if (S.demo.on && RANK[dt] != null) S.demo.tier = dt; if (qs.get("sample") === "1") sampleData(); if (qs.get("aimock")) S.demo.aiMock = qs.get("aimock") === "1"; save(); history.replaceState(null, "", location.pathname); }
  render();
  recheckLicense();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadCtl = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (hadCtl && !reloaded) { reloaded = true; if (V.queue) V.queue.then(function () { location.reload(); }); else location.reload(); } });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (r) { r.update(); }).catch(function () {});
  }
  window.__HT = { state: function () { return S; }, stockOf: stockOf, locked: locked, flush: function () { return V.queue; }, sync: function () { lastPull = 0; return syncNow().then(function () { return V.queue; }); }, status: function () { return { s: V.st.s, msg: V.st.msg, srv: V.srv, ver: V.ver, dirty: V.dirty, user: V.user, claim: !!V.needClaim }; } }; // for automated tests
})();
