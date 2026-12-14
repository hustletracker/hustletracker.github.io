/* School Notes — public, single-account notes app.
 * Notes are encrypted on the device (AES-256-GCM, key from PBKDF2-SHA256 of the password, 310k rounds)
 * before anything is saved or synced. The server (Supabase, table sn_vault) only ever gets the username,
 * a separate login proof (different PBKDF2 salt; bcrypt-hashed on the server), the public salt and the
 * encrypted blob. Only one account can ever be made: setup closes forever after the first one.
 * AI uses the owner's own Google Gemini key, stored inside the encrypted vault and sent only to Google. */
(function () {
  "use strict";
  var C = window.SN_CONFIG || {};
  var VKEY = "sn:vault", PKEY = "sn:prefs", ITER = 310000, AUTH_ITER = 100000;
  var enc = new TextEncoder(), dec = new TextDecoder();
  var $app = document.getElementById("app");
  var LOGO = (document.querySelector('link[rel="icon"]') || {}).href || "";

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function b64(u8) { var s = ""; u8 = new Uint8Array(u8); for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function normUser(u) { return String(u || "").trim().toLowerCase(); }
  function validUser(u) { return /^[a-z0-9_.-]{3,24}$/.test(u); }
  function prefs() { try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { return {}; } }
  function setPrefs(p) { try { localStorage.setItem(PKEY, JSON.stringify(Object.assign(prefs(), p))); } catch (e) {} }
  function vault() { try { return JSON.parse(localStorage.getItem(VKEY) || "null"); } catch (e) { return null; } }
  function ago(t) { var s = (Date.now() - t) / 1000; if (s < 60) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; var d = new Date(t); return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
  var I = {
    search: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    gear: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    pin: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3a1 1 0 0 1 .7 1.7L15.4 6l2.6 5.2 1.3-1.3a1 1 0 0 1 1.4 1.4L17.4 14.6l-4.3-4.3-4.6 8.2-.9-.9 3.6-7-4.3-4.3 3.3-3.3a1 1 0 0 1 1.4 1.4L10.3 6 15.3 3.3A1 1 0 0 1 16 3z"/></svg>',
    pinO: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z"/></svg>',
    trash: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    spark: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.6L19 9.5l-5.2 1.9L12 17l-1.8-5.6L5 9.5l5.2-1.9zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg>'
  };

  /* ---------- state ---------- */
  function defaults() { return { v: 1, notes: [], deleted: {}, ai: { key: "", model: C.DEFAULT_MODEL || "gemini-3.5-flash-lite", at: 0 } }; }
  var S = null; // decrypted data (only in memory while logged in)
  var K = { key: null, salt: null, iter: ITER, user: null, auth: null, ver: 0, dirty: false, queue: Promise.resolve(), st: "synced", stMsg: "", at: 0, pt: null };
  var UI = { screen: "boot", sel: null, q: "", subj: "", editing: false, setupOpen: null, err: "", busy: false };

  /* ---------- crypto (same scheme as Hustle Tracker v1.3) ---------- */
  function deriveKey(pw, salt, iter) {
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function deriveAuth(pw, user) {
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("sn-auth:" + user), iterations: AUTH_ITER, hash: "SHA-256" }, k, 256);
    }).then(hex);
  }
  function encObj(key, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, enc.encode(JSON.stringify(obj))).then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; });
  }
  function decObj(key, iv, ct) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(ct)).then(function (pt) { return JSON.parse(dec.decode(pt)); }); }

  /* ---------- server ---------- */
  function rpc(fn, args) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 20000);
    return fetch(String(C.SUPABASE_URL).replace(/\/$/, "") + "/rest/v1/rpc/" + fn, {
      method: "POST", headers: { apikey: C.SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify(args || {}), signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (t) clearTimeout(t);
      if (!r.ok) {
        return r.text().then(function (txt) {
          var e = new Error("server"); e.http = r.status;
          // Function missing = the SQL hasn't been run yet.
          if (r.status === 404 || /PGRST202|Could not find the function|does not exist/i.test(txt)) e.notReady = true;
          throw e;
        });
      }
      return r.json();
    }, function () { if (t) clearTimeout(t); throw new Error("offline"); });
  }

  /* ---------- local save + sync ---------- */
  function writeLocal() {
    var snap = clone(S);
    K.queue = K.queue.then(function () {
      return encObj(K.key, snap).then(function (e) {
        localStorage.setItem(VKEY, JSON.stringify({ v: 1, user: K.user, salt: b64(K.salt), iter: K.iter, iv: e.iv, ct: e.ct, ver: K.ver, dirty: K.dirty }));
      });
    }).catch(function () { toast("Couldn't save on this device — storage may be full."); });
    return K.queue;
  }
  function save() { K.dirty = true; writeLocal(); schedulePush(); }
  function setSt(s, msg) { K.st = s; K.stMsg = msg || ""; if (s === "synced") K.at = Date.now(); paintSync(); }
  function schedulePush() { clearTimeout(K.pt); setSt("pending"); K.pt = setTimeout(syncNow, 1000); }
  function stamp(n) { return (n && n.updated) || 0; }
  function merge(local, remote) {
    var out = defaults(), del = {}, k;
    [remote.deleted || {}, local.deleted || {}].forEach(function (d) { for (k in d) del[k] = Math.max(del[k] || 0, d[k]); });
    var map = {};
    (remote.notes || []).forEach(function (n) { map[n.id] = n; });
    (local.notes || []).forEach(function (n) { var r = map[n.id]; if (!r || stamp(n) >= stamp(r)) map[n.id] = n; }); // ties: this device wins
    for (k in map) { if (!(del[k] && del[k] >= stamp(map[k]))) out.notes.push(map[k]); }
    out.deleted = del;
    var la = (local.ai || {}), ra = (remote.ai || {});
    out.ai = Object.assign(defaults().ai, (ra.at || 0) > (la.at || 0) ? ra : la);
    return out;
  }
  var pushing = false;
  function syncNow() {
    if (!K.key || pushing) return Promise.resolve();
    if (!navigator.onLine) { setSt("offline"); return Promise.resolve(); }
    pushing = true;
    var snap = clone(S);
    return encObj(K.key, snap).then(function (e) {
      return rpc("sn_put", { p_user: K.user, p_auth: K.auth, p_iv: e.iv, p_ct: e.ct, p_version: K.ver });
    }).then(function (res) {
      if (res && res.ok) {
        K.ver = res.version;
        if (JSON.stringify(snap) === JSON.stringify(S)) K.dirty = false;
        writeLocal(); setSt(K.dirty ? "pending" : "synced");
        pushing = false; if (K.dirty) schedulePush(); return;
      }
      if (res && res.error === "conflict") {
        return decObj(K.key, res.iv, res.ct).then(function (remote) {
          S = merge(S, remote); K.ver = res.version; pushing = false; K.dirty = true; writeLocal(); refreshAfterRemote(); return syncNow();
        });
      }
      pushing = false;
      if (res && res.error === "bad_login") return setSt("error", "Password was changed on another device — log out and log in again.");
      if (res && res.error === "locked") return setSt("error", "Too many wrong tries — sync paused for 15 minutes.");
      if (res && res.error === "too_big") return setSt("error", "Your notes are too big to sync.");
      setSt("error", "Couldn't sync — tap to try again");
    }).catch(function (err) { pushing = false; setSt(err && err.message === "offline" ? "offline" : "error", err && err.notReady ? "Server not set up yet" : ""); });
  }
  function pull() {
    if (!K.key || !navigator.onLine || pushing) return Promise.resolve();
    return rpc("sn_get", { p_user: K.user, p_auth: K.auth }).then(function (res) {
      if (!res || !res.ok) { if (res && res.error === "bad_login") setSt("error", "Password was changed on another device — log out and log in again."); return; }
      if (res.version === K.ver) { if (K.dirty) syncNow(); else setSt("synced"); return; }
      return decObj(K.key, res.iv, res.ct).then(function (remote) {
        S = K.dirty ? merge(S, remote) : Object.assign(defaults(), remote);
        K.ver = res.version; writeLocal(); refreshAfterRemote();
        if (K.dirty) return syncNow(); setSt("synced");
      });
    }).catch(function (err) { setSt(err && err.message === "offline" ? "offline" : "error"); });
  }
  function refreshAfterRemote() {
    // Don't yank the editor out from under typing; just refresh the list unless the open note changed elsewhere.
    if (UI.screen !== "app") return;
    var ed = document.getElementById("ed-body"), focused = ed && document.activeElement && (ed.contains(document.activeElement) || document.activeElement.id === "ed-title");
    if (UI.sel && !noteById(UI.sel)) { UI.sel = null; UI.editing = false; return render(); }
    if (focused) return renderList();
    render();
  }
  window.addEventListener("online", function () { if (K.key) { if (K.dirty) syncNow(); else pull(); } });
  window.addEventListener("offline", function () { if (K.key) setSt("offline"); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && K.key) { flushEditor(); pull(); } else if (K.key) flushEditor(); });
  window.addEventListener("focus", function () { if (K.key) pull(); });

  /* ---------- boot / auth ---------- */
  function boot() {
    applyTheme();
    var vt = vault();
    if (vt) { UI.screen = "login"; UI.lastUser = vt.user; render(); checkSetup(); return; }
    UI.screen = "checking"; render();
    checkSetup().then(function () { render(); });
  }
  function checkSetup() {
    return rpc("sn_exists", {}).then(function (exists) {
      UI.setupOpen = !exists; UI.notReady = false; UI.offline = false;
      if (!vault()) UI.screen = exists ? "login" : "setup";
      if (UI.screen === "login" || UI.screen === "setup") render();
    }).catch(function (err) {
      if (err && err.notReady) { UI.notReady = true; if (!vault()) UI.screen = "notready"; }
      else { UI.offline = true; if (!vault()) UI.screen = "offline"; }
      if (UI.screen !== "app") render();
    });
  }
  function doSetup() {
    var u = normUser(val("a-user")), p = val("a-pw"), p2 = val("a-pw2");
    if (!validUser(u)) return authErr("Username: 3–24 letters, numbers, _ . or -");
    if (p.length < 8) return authErr("Use at least 8 characters for the password.");
    if (p !== p2) return authErr("The passwords don't match.");
    busy(true);
    var salt = crypto.getRandomValues(new Uint8Array(16));
    Promise.all([deriveKey(p, salt, ITER), deriveAuth(p, u)]).then(function (r) {
      var key = r[0], auth = r[1], data = defaults();
      data.notes.push(welcomeNote());
      return encObj(key, data).then(function (e) {
        return rpc("sn_setup", { p_user: u, p_auth: auth, p_salt: b64(salt), p_iter: ITER, p_iv: e.iv, p_ct: e.ct });
      }).then(function (res) {
        if (!res || !res.ok) {
          busy(false);
          if (res && res.error === "closed") { UI.setupOpen = false; UI.screen = "login"; render(); return toast("This notes app already has its account. Log in instead."); }
          return authErr("Couldn't set up the account. Try again.");
        }
        start(u, auth, key, salt, ITER, data, res.version, false);
        toast("Account ready — only you can read these notes.");
      });
    }).catch(function (err) { busy(false); authErr(err && err.notReady ? "The server isn't set up yet." : "You need internet to set up the account."); });
  }
  function doLogin() {
    var u = normUser(val("a-user")), p = val("a-pw");
    if (!u || !p) return authErr("Enter your username and password.");
    busy(true);
    var vt = vault();
    function offlineLogin() {
      if (!vt || vt.user !== u) { busy(false); return authErr("You need internet to log in on a new device."); }
      var salt = unb64(vt.salt);
      return Promise.all([deriveKey(p, salt, vt.iter), deriveAuth(p, u)]).then(function (r) {
        return decObj(r[0], vt.iv, vt.ct).then(function (data) {
          K.dirty = !!vt.dirty;
          start(u, r[1], r[0], salt, vt.iter, data, vt.ver || 0, true);
          setSt("offline");
        });
      }).catch(function () { busy(false); authErr("Wrong username or password."); });
    }
    if (!navigator.onLine) return offlineLogin();
    rpc("sn_salt", { p_user: u }).then(function (sr) {
      if (!sr) { busy(false); return authErr("Wrong username or password."); }
      var salt = unb64(sr.salt);
      return Promise.all([deriveKey(p, salt, sr.iter), deriveAuth(p, u)]).then(function (r) {
        return rpc("sn_get", { p_user: u, p_auth: r[1] }).then(function (res) {
          if (!res || !res.ok) { busy(false); return authErr(res && res.error === "locked" ? "Too many wrong tries. Wait 15 minutes and try again." : "Wrong username or password."); }
          return decObj(r[0], res.iv, res.ct).then(function (remote) {
            var data = Object.assign(defaults(), remote);
            // Unsynced changes from this device (same account) get merged in, never dropped.
            if (vt && vt.user === u && vt.dirty) {
              return deriveKey(p, unb64(vt.salt), vt.iter).then(function (lk) { return decObj(lk, vt.iv, vt.ct); }).then(function (local) {
                K.dirty = true; start(u, r[1], r[0], salt, sr.iter, merge(local, data), res.version, false); syncNow();
              }, function () { start(u, r[1], r[0], salt, sr.iter, data, res.version, false); });
            }
            K.dirty = false; start(u, r[1], r[0], salt, sr.iter, data, res.version, false);
          });
        });
      });
    }).catch(function (err) {
      if (err && err.message === "offline") return offlineLogin();
      busy(false); authErr(err && err.notReady ? "The server isn't set up yet." : "Couldn't log in. Try again.");
    });
  }
  function start(u, auth, key, salt, iter, data, ver, offline) {
    K.user = u; K.auth = auth; K.key = key; K.salt = salt; K.iter = iter; K.ver = ver;
    S = Object.assign(defaults(), data); S.ai = Object.assign(defaults().ai, S.ai || {}); if (!S.deleted) S.deleted = {};
    setPrefs({ lastUser: u });
    UI.setupOpen = false; // an account exists now, so setup is closed for good
    UI.screen = "app"; UI.busy = false; UI.err = ""; UI.sel = null; UI.editing = false;
    if (window.matchMedia("(min-width: 900px)").matches) { var l = visibleNotes(); if (l[0]) UI.sel = l[0].id; }
    writeLocal(); render(); if (!offline) setSt(K.dirty ? "pending" : "synced");
  }
  function logout(erase) {
    flushEditor();
    var go = function () {
      K.queue.then(function () {
        if (erase) localStorage.removeItem(VKEY);
        K = { key: null, salt: null, iter: ITER, user: null, auth: null, ver: 0, dirty: false, queue: Promise.resolve(), st: "synced", stMsg: "", at: 0, pt: null };
        S = null; closeSheet(); UI.screen = vault() ? "login" : (UI.setupOpen ? "setup" : "login"); render();
        toast(erase ? "Logged out and removed from this device." : "Logged out.");
      });
    };
    if (K.dirty && navigator.onLine) { syncNow().then(go); } else go();
  }
  function welcomeNote() {
    var t = Date.now();
    return { id: uid(), title: "Welcome to School Notes", subject: "Other", pinned: false, created: t, updated: t,
      html: "<h2>How it works</h2><ul><li>Tap <b>New note</b> and pick a subject.</li><li>Notes save by themselves and sync to your other devices.</li><li>Use the AI buttons to summarize, fix spelling, or make study questions. You always see a preview first.</li></ul><ul class=\"check\"><li>Add your free Gemini key in Settings to turn on AI</li></ul>" };
  }

  /* ---------- notes ---------- */
  function noteById(id) { return S && S.notes.filter(function (n) { return n.id === id; })[0]; }
  function textOf(html) { var d = document.createElement("div"); d.innerHTML = html || ""; d.querySelectorAll("li,h2,h3,p,div,br").forEach(function (el) { el.insertAdjacentText("beforeend", " "); }); return (d.textContent || "").replace(/\s+/g, " ").trim(); }
  function subjects() { var m = {}; S.notes.forEach(function (n) { if (n.subject) m[n.subject] = 1; }); return Object.keys(m).sort(); }
  function visibleNotes() {
    var q = UI.q.toLowerCase();
    return S.notes.filter(function (n) {
      if (UI.subj && n.subject !== UI.subj) return false;
      if (!q) return true;
      return (n.title + " " + n.subject + " " + textOf(n.html)).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return (b.pinned - a.pinned) || (b.updated - a.updated); });
  }
  function newNote() {
    flushEditor();
    var t = Date.now(), n = { id: uid(), title: "", subject: UI.subj || "", pinned: false, created: t, updated: t, html: "" };
    S.notes.push(n); UI.sel = n.id; UI.editing = true; UI.q = ""; save(); render();
    setTimeout(function () { var el = document.getElementById("ed-title"); if (el) el.focus(); }, 30);
  }
  function openNote(id) { flushEditor(); UI.sel = id; UI.editing = true; render(); }
  function delNote(id) {
    var n = noteById(id); if (!n) return;
    var copy = clone(n);
    S.notes = S.notes.filter(function (x) { return x.id !== id; }); S.deleted[id] = Date.now();
    if (UI.sel === id) { UI.sel = null; UI.editing = false; }
    save(); render();
    toast("Note deleted", "Undo", function () { delete S.deleted[id]; copy.updated = Date.now(); S.notes.push(copy); UI.sel = id; save(); render(); });
  }
  function togglePin(id) { var n = noteById(id); if (!n) return; n.pinned = !n.pinned; n.updated = Date.now(); save(); render(); }
  var edTimer = null;
  function edChanged() { var s = document.getElementById("ed-saved"); if (s) s.textContent = "Saving…"; clearTimeout(edTimer); edTimer = setTimeout(flushEditor, 500); }
  function flushEditor() {
    clearTimeout(edTimer);
    if (!S || !UI.sel) return;
    var n = noteById(UI.sel), b = document.getElementById("ed-body"), t = document.getElementById("ed-title"), sj = document.getElementById("ed-subject");
    if (!n || !b) return;
    var html = cleanHtml(b.innerHTML), title = t.value, subj = sj.value.trim();
    if (html === n.html && title === n.title && subj === n.subject) { var s0 = document.getElementById("ed-saved"); if (s0) s0.textContent = "Saved"; return; }
    n.html = html; n.title = title; n.subject = subj; n.updated = Date.now();
    save(); renderList();
    var s = document.getElementById("ed-saved"); if (s) s.textContent = "Saved";
  }
  // Keep only safe formatting tags (bold, italic, headings, lists, checklists).
  function cleanHtml(html) {
    var d = document.createElement("div"); d.innerHTML = html;
    var ok = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, H2: 1, H3: 1, UL: 1, OL: 1, LI: 1, P: 1, DIV: 1, BR: 1 };
    (function walk(el) {
      Array.prototype.slice.call(el.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !ok[c.tagName]) {
          if (c.nodeType === 1 && /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|SVG)$/.test(c.tagName)) { c.remove(); return; }
          if (c.nodeType === 1) { walk(c); while (c.firstChild) el.insertBefore(c.firstChild, c); }
          c.remove(); return;
        }
        var keepCls = (c.tagName === "UL" && c.classList.contains("check")) ? "check" : (c.tagName === "LI" && c.classList.contains("done")) ? "done" : "";
        Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
        if (keepCls) c.className = keepCls;
        walk(c);
      });
    })(d);
    return d.innerHTML.replace(/^(<br>)+$/, "");
  }

  /* ---------- markdown <-> html (for AI) ---------- */
  function toMd(html) {
    var d = document.createElement("div"); d.innerHTML = html || ""; var out = [];
    function inl(el) {
      var s = ""; el.childNodes.forEach(function (c) {
        if (c.nodeType === 3) s += c.textContent;
        else if (c.nodeType === 1) {
          if (c.tagName === "B" || c.tagName === "STRONG") s += "**" + inl(c) + "**";
          else if (c.tagName === "I" || c.tagName === "EM") s += "*" + inl(c) + "*";
          else if (c.tagName === "BR") s += "\n";
          else if (/^(UL|OL)$/.test(c.tagName)) { /* nested list handled by block */ }
          else s += inl(c);
        }
      }); return s;
    }
    function block(el, depth) {
      el.childNodes.forEach(function (c) {
        if (c.nodeType === 3) { if (c.textContent.trim()) out.push(c.textContent.trim()); return; }
        if (c.nodeType !== 1) return;
        var tg = c.tagName, pad = new Array(depth + 1).join("  ");
        if (tg === "H2") out.push("## " + inl(c));
        else if (tg === "H3") out.push("### " + inl(c));
        else if (tg === "UL" || tg === "OL") {
          var chk = c.classList.contains("check"), i = 0;
          c.childNodes.forEach(function (li) {
            if (li.nodeType !== 1 || li.tagName !== "LI") return; i++;
            out.push(pad + (chk ? (li.classList.contains("done") ? "- [x] " : "- [ ] ") : tg === "OL" ? i + ". " : "- ") + inl(li).trim());
            li.childNodes.forEach(function (sub) { if (sub.nodeType === 1 && /^(UL|OL)$/.test(sub.tagName)) { var w = document.createElement("div"); w.appendChild(sub.cloneNode(true)); block(w, depth + 1); } });
          });
        } else if (tg === "BR") out.push("");
        else { var hasBlock = c.querySelector && c.querySelector("ul,ol,h2,h3,div,p"); if (hasBlock) block(c, depth); else out.push(inl(c)); }
      });
    }
    block(d, 0);
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function inlineMd(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>"); }
  function fromMd(md) {
    var lines = String(md || "").replace(/\r/g, "").split("\n"), html = "", list = null;
    function close() { if (list) { html += "</" + list.tag + ">"; list = null; } }
    function open(tag, cls) { var key = tag + (cls || ""); if (!list || list.key !== key) { close(); html += "<" + tag + (cls ? ' class="' + cls + '"' : "") + ">"; list = { tag: tag, key: key }; } }
    lines.forEach(function (raw) {
      var l = raw.replace(/\s+$/, ""), m;
      if (!l.trim()) { close(); return; }
      if ((m = l.match(/^\s*#{1,2}\s+(.*)$/))) { close(); html += "<h2>" + inlineMd(m[1]) + "</h2>"; return; }
      if ((m = l.match(/^\s*#{3,6}\s+(.*)$/))) { close(); html += "<h3>" + inlineMd(m[1]) + "</h3>"; return; }
      if ((m = l.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/))) { open("ul", "check"); html += "<li" + (m[1] !== " " ? ' class="done"' : "") + ">" + inlineMd(m[2]) + "</li>"; return; }
      if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { open("ul"); html += "<li>" + inlineMd(m[1]) + "</li>"; return; }
      if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) { open("ol"); html += "<li>" + inlineMd(m[1]) + "</li>"; return; }
      close(); html += "<p>" + inlineMd(l.trim()) + "</p>";
    });
    close(); return html;
  }

  /* ---------- AI (owner's own Gemini key) ---------- */
  var AI = {
    summary: { label: "Summarize", mode: "insert", sys: "You help a middle school student study. Summarize the student's class notes into a short, clear study summary: a one-sentence overview, then 3–8 bullet points with the key ideas, terms and facts. Use simple words. Only use information that is in the notes. Output Markdown: start with the line '## Summary', then bullets with '- '." },
    fix: { label: "Fix spelling & grammar", mode: "replace", sys: "Fix the spelling, grammar, capitalization and punctuation in the student's notes. Keep their words, meaning, order and voice — do not add new information, do not remove content, and do not make it sound fancier. Keep the same structure: headings stay headings ('## '), bullet lists stay bullets ('- '), checklist items keep '- [ ] ' or '- [x] '. Output only the fixed notes in Markdown, nothing else." },
    quiz: { label: "Study questions", mode: "insert", sys: "Write 5–8 study questions a middle school teacher might ask about these notes, each followed by a short answer. Only use what is in the notes. Output Markdown: start with '## Study questions', then a numbered list where each item is the question in bold followed by ' — ' and the answer." },
    simple: { label: "Explain simpler", mode: "insert", sys: "Explain the main ideas in these class notes in simpler words, like you're helping a classmate who missed the lesson. Short sentences, an everyday example if it helps, under 200 words. Only use what is in the notes. Output Markdown starting with '## In simpler words'." }
  };
  function callGemini(sys, text) {
    var key = (S.ai.key || "").trim(), model = (S.ai.model || C.DEFAULT_MODEL || "gemini-3.5-flash-lite").trim();
    var url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
    return fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: text }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 2048 } })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) {
          var m = (j.error && j.error.message) || "";
          if (r.status === 400 && /api key/i.test(m)) throw new Error("Google says your AI key isn't valid. Check it in Settings.");
          if (r.status === 403) throw new Error("Google refused the key. Make sure it's a Gemini API key from aistudio.google.com.");
          if (r.status === 404) throw new Error("Google doesn't know the model \"" + model + "\". Change the model name in Settings.");
          if (r.status === 429) throw new Error("You hit the free AI limit for now. Wait a minute and try again.");
          throw new Error("The AI didn't answer (" + r.status + "). Try again.");
        }
        var parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
        var out = parts.map(function (p) { return p.text || ""; }).join("").trim();
        if (!out) throw new Error("The AI sent back nothing. Try again.");
        return out.replace(/^```(?:markdown|md)?\s*\n?/i, "").replace(/\n?```\s*$/, "");
      });
    }, function () { throw new Error("You need internet for AI help."); });
  }
  var lastUndo = null;
  function runAI(kind) {
    flushEditor();
    var n = noteById(UI.sel); if (!n) return;
    if (!(S.ai.key || "").trim()) return noKeySheet();
    var md = toMd(n.html), a = AI[kind];
    if (!md.trim() && !n.title.trim()) return toast("Write something in the note first.");
    openSheet('<h2>' + esc(a.label) + '</h2><p class="sub">Asking Google Gemini…</p><div class="preview"><span class="spin"></span></div><div class="row"><button class="btn" data-act="close">Cancel</button></div>');
    var token = {}; UI.aiToken = token;
    callGemini(a.sys, (n.title ? "Title: " + n.title + "\n" : "") + (n.subject ? "Subject: " + n.subject + "\n" : "") + "\nNotes:\n" + md).then(function (out) {
      if (UI.aiToken !== token || !document.querySelector(".sheet")) return;
      UI.aiOut = { kind: kind, md: out, id: n.id };
      var primary = a.mode === "replace" ? "Replace note" : "Insert at end";
      var secondary = a.mode === "replace" ? "Insert at end" : "Replace note";
      openSheet('<h2>' + esc(a.label) + '</h2><p class="sub">Preview — your note won\'t change unless you tap a button below.</p><div class="preview" id="ai-preview">' + fromMd(out) + '</div>' +
        '<div class="row"><button class="btn btn-primary" data-act="ai-apply" data-m="' + (a.mode) + '">' + primary + '</button><button class="btn" data-act="ai-apply" data-m="' + (a.mode === "replace" ? "insert" : "replace") + '">' + secondary + '</button></div>' +
        '<div class="row"><button class="btn btn-ghost" data-act="ai-copy">Copy</button><button class="btn btn-ghost" data-act="close">Cancel</button></div>');
    }).catch(function (e) {
      if (UI.aiToken !== token) return;
      openSheet('<h2>' + esc(a.label) + '</h2><p class="sub">' + esc(e.message) + '</p><div class="row"><button class="btn" data-act="close">OK</button><button class="btn btn-ghost" data-act="settings">Settings</button></div>');
    });
  }
  function aiApply(mode) {
    var o = UI.aiOut, n = o && noteById(o.id); if (!n) return closeSheet();
    lastUndo = { id: n.id, html: n.html };
    var add = fromMd(o.md);
    n.html = mode === "replace" ? add : (n.html || "") + add;
    n.updated = Date.now(); save(); closeSheet(); render();
    toast(mode === "replace" ? "Note replaced" : "Added to the end", "Undo", function () {
      var m = noteById(lastUndo.id); if (!m) return; m.html = lastUndo.html; m.updated = Date.now(); save(); render(); toast("Undone");
    });
  }
  function noKeySheet() {
    openSheet('<h2>Turn on AI help</h2><p class="sub">This page uses your own free Google Gemini key, so it costs nothing.</p>' +
      '<ol style="padding-left:20px;margin:0 0 10px;line-height:1.7"><li>Go to <b>aistudio.google.com</b> and sign in with a Google account.</li><li>Tap <b>Get API key</b> → <b>Create API key</b>.</li><li>Copy it and paste it in <b>Settings → AI key</b> here.</li></ol>' +
      '<p class="small muted">Your key is locked inside your encrypted notes and only ever sent to Google. If a school Google account blocks AI Studio, use a personal one.</p>' +
      '<div class="row"><button class="btn btn-primary" data-act="settings">Open Settings</button><button class="btn" data-act="close">Not now</button></div>');
  }

  /* ---------- settings ---------- */
  function settingsSheet() {
    flushEditor();
    var t = prefs().theme || "system";
    openSheet('<h2>Settings</h2><p class="sub">Logged in as <b>' + esc(K.user) + '</b></p>' +
      '<div class="set-group"><h3>Sync</h3><button class="btn btn-block" data-act="sync" id="set-sync">' + esc(syncLabel()) + '</button></div>' +
      '<div class="set-group"><h3>Look</h3><div class="seg">' + ["system", "light", "dark"].map(function (m) { return '<button data-act="theme" data-m="' + m + '" class="' + (t === m ? "on" : "") + '">' + m[0].toUpperCase() + m.slice(1) + '</button>'; }).join("") + '</div></div>' +
      '<div class="set-group"><h3>AI (Google Gemini)</h3>' +
        '<div class="field"><label for="s-key">AI key</label><input class="input" id="s-key" type="password" autocomplete="off" placeholder="Paste your Gemini API key" value="' + esc(S.ai.key) + '"></div>' +
        '<div class="field"><label for="s-model">Model</label><input class="input" id="s-model" autocomplete="off" value="' + esc(S.ai.model) + '"><div class="small muted" style="margin-top:4px">Default: ' + esc(C.DEFAULT_MODEL) + '. If Google retires it, try gemini-flash-latest.</div></div>' +
        '<div class="row" style="margin-top:0"><button class="btn btn-primary" data-act="save-ai">Save AI settings</button><button class="btn" data-act="test-ai">Test key</button></div>' +
        '<div class="small muted" style="margin-top:8px">Get a free key at aistudio.google.com. It\'s stored inside your encrypted notes and syncs to your devices.</div></div>' +
      '<div class="set-group"><h3>Account</h3>' +
        '<button class="btn btn-block" data-act="import" style="margin-bottom:8px">Import notes from a file</button><input type="file" id="imp-file" accept=".json,application/json" hidden>' +
        '<button class="btn btn-block" data-act="chpw" style="margin-bottom:8px">Change password</button>' +
        '<button class="btn btn-block" data-act="logout" style="margin-bottom:8px">Log out</button>' +
        '<button class="btn btn-block btn-danger" data-act="logout-erase">Log out and remove from this device</button>' +
        '<div class="small muted" style="margin-top:6px">Use “remove from this device” on school or shared computers.</div></div>' +
      '<div class="set-group"><h3>Privacy</h3><p class="small muted" style="margin:0">Your notes are locked with AES-256 encryption on your device using a key made from your password. The server only stores the locked copy, so nobody else can read them. There\'s only one account on this page and no way to make another. If you forget your password it can\'t be reset.</p></div>' +
      '<div class="row"><button class="btn" data-act="close">Done</button></div><p class="small muted" style="text-align:center">School Notes v' + esc(C.APP_VERSION) + '</p>');
  }
  function chpwSheet() {
    openSheet('<h2>Change password</h2><p class="sub">Your notes get re-locked with the new password everywhere.</p>' +
      '<div class="field"><label for="c-old">Current password</label><input class="input" id="c-old" type="password" autocomplete="current-password"></div>' +
      '<div class="field"><label for="c-new">New password</label><input class="input" id="c-new" type="password" autocomplete="new-password"></div>' +
      '<div class="field"><label for="c-new2">Confirm new password</label><input class="input" id="c-new2" type="password" autocomplete="new-password"></div>' +
      '<div class="err" id="c-err"></div><div class="row"><button class="btn btn-primary" data-act="chpw-go" data-enter>Change password</button><button class="btn" data-act="settings">Back</button></div>');
  }
  function doChpw() {
    var o = val("c-old"), p = val("c-new"), p2 = val("c-new2"), er = document.getElementById("c-err");
    function bad(m) { er.textContent = m; }
    if (p.length < 8) return bad("Use at least 8 characters.");
    if (p !== p2) return bad("The new passwords don't match.");
    if (!navigator.onLine) return bad("You need internet to change your password.");
    er.innerHTML = '<span class="spin"></span>';
    flushEditor();
    deriveAuth(o, K.user).then(function (oldAuth) {
      if (oldAuth !== K.auth) throw new Error("Current password is wrong.");
      var salt = crypto.getRandomValues(new Uint8Array(16));
      return Promise.all([deriveKey(p, salt, ITER), deriveAuth(p, K.user)]).then(function (r) {
        return encObj(r[0], S).then(function (e) {
          return rpc("sn_chpw", { p_user: K.user, p_auth: oldAuth, p_new_auth: r[1], p_salt: b64(salt), p_iter: ITER, p_iv: e.iv, p_ct: e.ct });
        }).then(function (res) {
          if (!res || !res.ok) throw new Error(res && res.error === "locked" ? "Too many wrong tries. Wait 15 minutes." : "Couldn't change it. Try again.");
          K.key = r[0]; K.auth = r[1]; K.salt = salt; K.iter = ITER; K.ver = res.version; K.dirty = false;
          writeLocal(); setSt("synced"); closeSheet(); toast("Password changed.");
        });
      });
    }).catch(function (e) { bad(e.message === "offline" ? "You need internet to change your password." : e.message); });
  }

  /* ---------- import (adds notes, never overwrites) ---------- */
  function toTime(v) { if (typeof v === "number") return v < 1e12 ? v * 1000 : v; var t = Date.parse(v || ""); return isNaN(t) ? 0 : t; }
  function importNotes(data) {
    var arr = Array.isArray(data) ? data : (data && Array.isArray(data.notes) ? data.notes : null);
    if (!arr) throw new Error("That file isn't a notes export.");
    var have = {}; S.notes.forEach(function (n) { have[(n.title || "").trim().toLowerCase() + "|" + textOf(n.html).toLowerCase()] = 1; });
    var added = 0, skipped = 0, now = Date.now();
    arr.forEach(function (x, i) {
      if (!x || typeof x !== "object") { skipped++; return; }
      var body = String(x.body != null ? x.body : (x.html != null ? x.html : (x.content != null ? x.content : "")));
      var html = /<[a-z][\s\S]*>/i.test(body) ? cleanHtml(body) : fromMd(body);
      var title = String(x.title || "").slice(0, 300), sig = title.trim().toLowerCase() + "|" + textOf(html).toLowerCase();
      if (!title.trim() && !textOf(html)) { skipped++; return; }
      if (have[sig]) { skipped++; return; }
      have[sig] = 1;
      var up = toTime(x.updatedAt || x.updated) || now, cr = toTime(x.createdAt || x.created) || up;
      S.notes.push({ id: uid() + i, title: title, subject: String(x.subject || "").slice(0, 60), pinned: !!x.pinned, created: cr, updated: up, html: html });
      added++;
    });
    if (added) save();
    return { added: added, skipped: skipped };
  }
  document.addEventListener("change", function (e) {
    if (e.target.id !== "imp-file" || !e.target.files || !e.target.files[0]) return;
    var f = e.target.files[0];
    if (f.size > 4000000) return toast("That file is too big.");
    f.text().then(function (txt) {
      var r = importNotes(JSON.parse(txt));
      closeSheet(); render();
      toast("Imported " + r.added + " note" + (r.added === 1 ? "" : "s") + (r.skipped ? " · skipped " + r.skipped + " already here" : ""));
    }).catch(function (er) { toast(er && er.message && er.message.indexOf("notes export") >= 0 ? er.message : "Couldn't read that file."); });
  });

  /* ---------- rendering ---------- */
  function val(id) { var e = document.getElementById(id); return e ? e.value : ""; }
  function authErr(m) { UI.err = m; var e = document.getElementById("a-err"); if (e) e.textContent = m; }
  function busy(b) { UI.busy = b; var btn = document.getElementById("a-go"); if (btn) { btn.disabled = b; btn.innerHTML = b ? '<span class="spin"></span>' : btn.getAttribute("data-label"); } }
  function applyTheme() {
    var t = prefs().theme || "system";
    var d = t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-mode", d ? "dark" : "light");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", d ? "#0b0d10" : "#0a7a4f");
  }
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
  function lockLine(t) { return '<div class="lockline">' + I.lock + esc(t) + '</div>'; }
  function authScreen(kind) {
    var last = prefs().lastUser || UI.lastUser || "";
    if (kind === "setup") {
      return '<div class="auth-wrap"><div class="auth card"><img class="logo" src="' + LOGO + '" alt=""><h1>Set up your account</h1><p class="lead">This notes page has one account. Make it now — after this, nobody else can make one.</p>' +
        '<div class="field"><label for="a-user">Username</label><input class="input" id="a-user" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="e.g. notetaker7"></div>' +
        '<div class="field"><label for="a-pw">Password</label><input class="input" id="a-pw" type="password" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
        '<div class="field"><label for="a-pw2">Confirm password</label><input class="input" id="a-pw2" type="password" autocomplete="new-password" data-enter="setup"></div>' +
        '<div class="err" id="a-err">' + esc(UI.err) + '</div>' +
        '<button class="btn btn-primary btn-block" id="a-go" data-act="setup" data-label="Create account">Create account</button>' +
        '<p class="small muted" style="text-align:center;margin:12px 0 0">Write your password down somewhere safe — it can\'t be reset.</p>' +
        lockLine("Encrypted on your device · only you can read it") + '</div></div>';
    }
    return '<div class="auth-wrap"><div class="auth card"><img class="logo" src="' + LOGO + '" alt=""><h1>' + (last ? "Welcome back" : "Log in") + '</h1><p class="lead">Log in to open your notes.</p>' +
      '<div class="field"><label for="a-user">Username</label><input class="input" id="a-user" autocomplete="username" autocapitalize="off" spellcheck="false" value="' + esc(last) + '"></div>' +
      '<div class="field"><label for="a-pw">Password</label><input class="input" id="a-pw" type="password" autocomplete="current-password" data-enter="login"></div>' +
      '<div class="err" id="a-err">' + esc(UI.err) + '</div>' +
      '<button class="btn btn-primary btn-block" id="a-go" data-act="login" data-label="Log in">Log in</button>' +
      (UI.setupOpen && !vault() ? '<button class="link btn-block" data-act="to-setup" style="margin-top:8px">Set up the account</button>' : '') +
      (vault() ? '<button class="link btn-block small" data-act="forgot" style="margin-top:6px">Forgot password?</button>' : '') +
      lockLine("Encrypted on your device · only you can read it") + '</div></div>';
  }
  function msgScreen(title, body, btn) {
    return '<div class="auth-wrap"><div class="auth card" style="text-align:center"><img class="logo" src="' + LOGO + '" alt=""><h1>' + esc(title) + '</h1><p class="lead">' + body + '</p>' +
      (btn ? '<button class="btn btn-primary btn-block" data-act="retry">' + esc(btn) + '</button>' : '') + '</div></div>';
  }
  function syncLabel() {
    if (K.st === "pending") return "Saving…";
    if (K.st === "offline") return "Offline — will sync later";
    if (K.st === "error") return K.stMsg || "Couldn't sync — tap to try again";
    return "Synced · " + ago(K.at || Date.now());
  }
  function paintSync() {
    var p = document.getElementById("sync-pill"); if (!p) return;
    p.className = "pill " + (K.st === "synced" ? "ok" : K.st === "pending" ? "" : "warn");
    p.textContent = K.st === "synced" ? "Synced" : K.st === "pending" ? "Saving…" : K.st === "offline" ? "Offline" : "Sync issue";
    p.title = syncLabel();
    var s = document.getElementById("set-sync"); if (s) s.textContent = syncLabel();
  }
  function listHtml() {
    var list = visibleNotes();
    if (!S.notes.length) return '<div class="empty"><h3>No notes yet</h3>Tap <b>New note</b> to start.</div>';
    if (!list.length) return '<div class="empty"><h3>Nothing found</h3>Try a different search.</div>';
    return list.map(function (n) {
      var tx = textOf(n.html);
      return '<button class="note-item' + (n.id === UI.sel ? " sel" : "") + '" data-act="open" data-id="' + esc(n.id) + '">' +
        '<div class="t">' + (n.pinned ? I.pin : "") + esc(n.title || "Untitled") + '</div>' +
        '<div class="s">' + esc(tx.slice(0, 160) || "No text yet") + '</div>' +
        '<div class="m">' + (n.subject ? '<span class="tag">' + esc(n.subject) + '</span>' : "") + '<span>' + ago(n.updated) + '</span></div></button>';
    }).join("");
  }
  function chipsHtml() {
    var subs = subjects(); if (!subs.length) return "";
    return '<div class="chips"><button class="chip' + (!UI.subj ? " on" : "") + '" data-act="subj" data-s="">All</button>' +
      subs.map(function (s) { return '<button class="chip' + (UI.subj === s ? " on" : "") + '" data-act="subj" data-s="' + esc(s) + '">' + esc(s) + '</button>'; }).join("") + '</div>';
  }
  function renderList() {
    var el = document.getElementById("note-list"); if (el) el.innerHTML = listHtml();
    var ch = document.getElementById("chips"); if (ch) ch.innerHTML = chipsHtml();
  }
  var SUBJ_SUGGEST = ["Math", "Science", "ELA", "Social Studies", "Reading", "Health", "Spanish", "Other"];
  function editorHtml() {
    var n = noteById(UI.sel);
    if (!n) return '<div class="no-note"><div><h3 style="color:var(--text);margin:0 0 6px">Pick a note</h3>or make a new one.</div></div>';
    var subs = subjects().concat(SUBJ_SUGGEST.filter(function (s) { return subjects().indexOf(s) < 0; }));
    return '<div class="ed-top"><button class="icon-btn back-btn" data-act="back" aria-label="Back">' + I.back + '</button><span class="grow"></span>' +
      '<span class="ed-saved" id="ed-saved">Saved</span>' +
      '<button class="icon-btn' + (n.pinned ? " on" : "") + '" data-act="pin" aria-label="' + (n.pinned ? "Unpin" : "Pin") + '" title="' + (n.pinned ? "Unpin" : "Pin") + '">' + (n.pinned ? I.pin : I.pinO) + '</button>' +
      '<button class="icon-btn" data-act="del" aria-label="Delete note" title="Delete">' + I.trash + '</button></div>' +
      '<div class="ed-card"><div class="ed-meta"><input class="ed-title" id="ed-title" placeholder="Title" value="' + esc(n.title) + '">' +
      '<input class="ed-subject" id="ed-subject" list="subj-list" placeholder="Subject" value="' + esc(n.subject) + '"><datalist id="subj-list">' + subs.map(function (s) { return '<option value="' + esc(s) + '">'; }).join("") + '</datalist></div>' +
      '<div class="toolbar" role="toolbar">' +
        '<button data-fmt="h2" title="Heading">H</button><button data-fmt="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-fmt="italic" title="Italic (Ctrl+I)"><i>I</i></button>' +
        '<span class="sep"></span><button data-fmt="ul" title="Bullets">• List</button><button data-fmt="ol" title="Numbered list">1. List</button><button data-fmt="check" title="Checklist">☐ To-do</button>' +
        '<span class="sep"></span><button data-fmt="p" title="Normal text">Text</button></div>' +
      '<div class="body" id="ed-body" contenteditable="true" spellcheck="true" data-ph="Start typing your notes…">' + (n.html || "") + '</div>' +
      '<div class="ai-bar"><span class="lbl">' + I.spark + 'AI</span>' +
        Object.keys(AI).map(function (k) { return '<button class="btn btn-sm" data-act="ai" data-k="' + k + '">' + esc(AI[k].label) + '</button>'; }).join("") + '</div></div>';
  }
  function render() {
    if (UI.screen === "boot" || UI.screen === "checking") { $app.innerHTML = '<div class="boot"><span class="spin"></span></div>'; return; }
    if (UI.screen === "notready") { $app.innerHTML = msgScreen("Almost ready", "School Notes is installed, but its server isn't switched on yet. Check back soon.", "Try again"); return; }
    if (UI.screen === "offline") { $app.innerHTML = msgScreen("You're offline", "Connect to the internet to set up or log in the first time.", "Try again"); return; }
    if (UI.screen === "setup" || UI.screen === "login") {
      var keepU = val("a-user"), keepP = val("a-pw");
      $app.innerHTML = authScreen(UI.screen);
      if (keepU) document.getElementById("a-user").value = keepU;
      if (keepP) document.getElementById("a-pw").value = keepP;
      var f = document.getElementById(UI.screen === "login" && document.getElementById("a-user").value ? "a-pw" : "a-user"); if (f && !keepP) f.focus();
      return;
    }
    var wide = window.matchMedia("(min-width: 900px)").matches;
    $app.innerHTML = '<div class="shell' + (UI.editing && !wide ? " editing" : "") + '">' +
      '<div class="top"><div class="brand"><img src="' + LOGO + '" alt="">School Notes</div><button class="pill" id="sync-pill" data-act="sync"></button>' +
      '<button class="icon-btn" data-act="settings" aria-label="Settings" title="Settings">' + I.gear + '</button></div>' +
      '<div class="main"><div class="list-pane"><div class="list-head"><div class="search">' + I.search + '<input class="input" id="q" type="search" placeholder="Search notes" value="' + esc(UI.q) + '"></div><div id="chips">' + chipsHtml() + '</div></div>' +
      '<button class="btn btn-primary fab" data-act="new">' + I.plus + 'New note</button>' +
      '<div class="notes" id="note-list">' + listHtml() + '</div></div>' +
      '<div class="editor-pane">' + editorHtml() + '</div></div></div>';
    paintSync();
  }

  /* ---------- sheets + toasts ---------- */
  function openSheet(html) {
    var r = document.getElementById("sheet-root");
    if (!r) { r = document.createElement("div"); r.id = "sheet-root"; document.body.appendChild(r); }
    r.innerHTML = '<div class="sheet-bg" data-act="bg"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    var f = r.querySelector("input"); if (f && window.matchMedia("(min-width: 900px)").matches) f.focus();
  }
  function closeSheet() { var r = document.getElementById("sheet-root"); if (r) r.remove(); UI.aiToken = null; }
  var toastT;
  function toast(msg, btn, fn) {
    var r = document.getElementById("toast-root"); clearTimeout(toastT);
    r.innerHTML = '<div class="toast"><span>' + esc(msg) + '</span>' + (btn ? '<button id="toast-btn">' + esc(btn) + '</button>' : '') + '</div>';
    if (btn) document.getElementById("toast-btn").onclick = function () { r.innerHTML = ""; fn(); };
    toastT = setTimeout(function () { r.innerHTML = ""; }, btn ? 7000 : 3000);
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var li = e.target.closest && e.target.closest("#ed-body ul.check > li");
    if (li && e.target === li) {
      var rect = li.getBoundingClientRect();
      if (e.clientX - rect.left < 26) { e.preventDefault(); li.classList.toggle("done"); edChanged(); return; }
    }
    var a = e.target.closest && e.target.closest("[data-act]"); if (!a) return;
    var act = a.getAttribute("data-act");
    if (act === "bg" && e.target !== a) return;
    switch (act) {
      case "setup": return doSetup();
      case "login": return doLogin();
      case "to-setup": UI.screen = "setup"; UI.err = ""; return render();
      case "forgot": return openSheet('<h2>Forgot password?</h2><p class="sub">Your password is the only key to your notes, so it can\'t be reset — not even by us. Try any passwords you might have used. On a device where you\'re still logged in, your notes stay open.</p><div class="row"><button class="btn" data-act="close">OK</button></div>');
      case "retry": UI.screen = "checking"; render(); return checkSetup().then(render);
      case "new": return newNote();
      case "open": return openNote(a.getAttribute("data-id"));
      case "back": flushEditor(); UI.editing = false; return render();
      case "pin": flushEditor(); return togglePin(UI.sel);
      case "del": flushEditor(); return delNote(UI.sel);
      case "subj": UI.subj = a.getAttribute("data-s"); return renderList();
      case "ai": return runAI(a.getAttribute("data-k"));
      case "ai-apply": return aiApply(a.getAttribute("data-m"));
      case "ai-copy": var tx = UI.aiOut ? UI.aiOut.md : ""; if (navigator.clipboard) navigator.clipboard.writeText(tx).then(function () { toast("Copied"); }, function () {}); return;
      case "close": case "bg": return closeSheet();
      case "settings": return settingsSheet();
      case "sync": if (!navigator.onLine) return toast("You're offline — it'll sync when you're back online"); setSt("pending"); return (K.dirty ? syncNow() : pull()).then(function () { if (K.st === "synced") toast("Synced"); });
      case "theme": setPrefs({ theme: a.getAttribute("data-m") }); applyTheme(); return settingsSheet();
      case "save-ai": S.ai.key = val("s-key").trim(); S.ai.model = val("s-model").trim() || C.DEFAULT_MODEL; S.ai.at = Date.now(); save(); closeSheet(); return toast(S.ai.key ? "AI is on" : "AI key removed");
      case "test-ai":
        S.ai.key = val("s-key").trim(); S.ai.model = val("s-model").trim() || C.DEFAULT_MODEL; S.ai.at = Date.now(); save();
        if (!S.ai.key) return toast("Paste a key first");
        toast("Testing…");
        return callGemini("Reply with just the word OK.", "Say OK").then(function () { toast("Key works — AI is on"); }, function (er) { toast(er.message); });
      case "import": var fi = document.getElementById("imp-file"); if (fi) fi.click(); return;
      case "chpw": return chpwSheet();
      case "chpw-go": return doChpw();
      case "logout": return logout(false);
      case "logout-erase": return logout(true);
    }
  });
  document.addEventListener("mousedown", function (e) { if (e.target.closest && e.target.closest(".toolbar button")) e.preventDefault(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".toolbar button"); if (!b) return;
    var body = document.getElementById("ed-body"); if (!body) return;
    body.focus();
    var f = b.getAttribute("data-fmt");
    if (f === "bold" || f === "italic") document.execCommand(f);
    else if (f === "h2") document.execCommand("formatBlock", false, "h2");
    else if (f === "p") document.execCommand("formatBlock", false, "div");
    else if (f === "ul") document.execCommand("insertUnorderedList");
    else if (f === "ol") document.execCommand("insertOrderedList");
    else if (f === "check") {
      var sel = window.getSelection(), node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode);
      var ul = node && node.closest && node.closest("#ed-body ul");
      if (ul) ul.classList.toggle("check");
      else { document.execCommand("insertUnorderedList"); node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode); ul = node && node.closest && node.closest("#ed-body ul"); if (ul) ul.classList.add("check"); }
    }
    edChanged();
  });
  document.addEventListener("input", function (e) {
    var id = e.target.id;
    if (id === "q") { UI.q = e.target.value; renderList(); return; }
    if (id === "ed-body" || id === "ed-title" || id === "ed-subject") edChanged();
  });
  document.addEventListener("change", function (e) { if (e.target.id === "ed-subject") flushEditor(); });
  document.addEventListener("paste", function (e) {
    if (!e.target.closest || !e.target.closest("#ed-body")) return;
    e.preventDefault();
    var t = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, t);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById("sheet-root")) { closeSheet(); return; }
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      var w = e.target.getAttribute("data-enter");
      if (UI.screen === "setup" && (w || e.target.id === "a-user" || e.target.id === "a-pw")) { if (w) return doSetup(); var nx = document.getElementById(e.target.id === "a-user" ? "a-pw" : "a-pw2"); if (nx) nx.focus(); return; }
      if (UI.screen === "login" && (e.target.id === "a-user" || e.target.id === "a-pw")) { if (e.target.id === "a-pw") return doLogin(); document.getElementById("a-pw").focus(); return; }
      if (e.target.id === "ed-title") { e.preventDefault(); var b = document.getElementById("ed-body"); if (b) b.focus(); return; }
      var go = document.querySelector("#sheet-root [data-enter]"); if (go && e.target.closest("#sheet-root")) { go.click(); return; }
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && UI.screen === "app") { e.preventDefault(); var q = document.getElementById("q"); if (q) q.focus(); }
  });
  window.addEventListener("beforeunload", function () { flushEditor(); });
  var wasWide = window.matchMedia("(min-width: 900px)").matches;
  window.addEventListener("resize", function () { var w = window.matchMedia("(min-width: 900px)").matches; if (w !== wasWide && UI.screen === "app") { wasWide = w; flushEditor(); render(); } });

  /* ---------- service worker (scoped to this folder only) ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadCtl = !!(navigator.serviceWorker.controller && /\/sw\.js$/.test(navigator.serviceWorker.controller.scriptURL) && navigator.serviceWorker.controller.scriptURL.indexOf(location.pathname.replace(/[^/]*$/, "")) === 0), reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadCtl && !reloaded) { reloaded = true; flushEditor(); K.queue.then(function () { location.reload(); }); }
    });
    navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).then(function (r) { r.update(); }).catch(function () {});
  }

  // Test hook (read-only view for automated tests).
  window.__SN = { state: function () { return S ? clone(S) : null; }, k: function () { return { user: K.user, ver: K.ver, dirty: K.dirty, st: K.st }; }, toMd: toMd, fromMd: fromMd, importNotes: function (d) { return importNotes(d); }, flush: flushEditor };
  boot();
})();
