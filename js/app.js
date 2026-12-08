/* 2026 Dubai Safety Officer Working Guide - application logic (vanilla JS, no dependencies) */
(function () {
  "use strict";

  var D = window.HSE_DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $("#view");

  /* ---------- Storage helpers (safe when storage is blocked) ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("hse." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem("hse." + k, JSON.stringify(v)); return true; } catch (e) { toast("Could not save on this device", true); return false; }
    },
    del: function (k) { try { localStorage.removeItem("hse." + k); } catch (e) {} }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(s, n) { var d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  var EXT = { index: [], binders: {}, homeExtra: null };

  /* ---------- Sites (each site keeps its own checklists, logs and registers) ---------- */
  function getSites() {
    var s = store.get("sites", null);
    var rest = (Array.isArray(s) ? s : []).filter(function (x) { return x && x.id && x.id !== "main"; });
    var main = (Array.isArray(s) ? s : []).filter(function (x) { return x && x.id === "main"; })[0] || { id: "main", name: "Main site" };
    return [main].concat(rest);
  }
  function siteId() {
    var id = store.get("site", "main");
    return getSites().some(function (x) { return x.id === id; }) ? id : "main";
  }
  function siteName(id) {
    id = id || siteId();
    var f = getSites().filter(function (x) { return x.id === id; })[0];
    return f ? f.name : "Main site";
  }
  function skey(k, id) { id = id || siteId(); return id === "main" ? k : "site." + id + "." + k; }
  function sget(k, d) { return store.get(skey(k), d); }
  function sset(k, v) { return store.set(skey(k), v); }
  function sdel(k) { store.del(skey(k)); }
  function sgetFor(id, k, d) { return store.get(skey(k, id), d); }
  function setSite(id) { store.set("site", id); }
  function ROLE() { return store.get("role", "new") === "senior" ? "senior" : "new"; }

  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 600);
    } catch (e) { toast("Download is not available on this device", true); }
  }

  /* ---------- Action register (corrective actions; defects from checklists land here) ---------- */
  function getActions() { return sget("actions", []); }
  function saveActions(l) { return sset("actions", l); }
  function addAction(a) {
    var l = getActions();
    a.id = a.id || uid("a"); a.status = a.status || "Open"; a.opened = a.opened || today();
    l.push(a); saveActions(l);
    return a;
  }

  /* ---------- Photo evidence (IndexedDB, compressed, stays on this device) ---------- */
  var photoDB = null;
  function pdb() {
    if (photoDB) { return photoDB; }
    photoDB = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error("IndexedDB unavailable")); return; }
      var rq;
      try { rq = indexedDB.open("hse-photos", 1); } catch (e) { rej(e); return; }
      rq.onupgradeneeded = function () {
        var st = rq.result.createObjectStore("photos", { keyPath: "id" });
        st.createIndex("site", "site"); st.createIndex("ref", "ref");
      };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
    photoDB.catch(function () { photoDB = null; });
    return photoDB;
  }
  function ptx(mode, fn) {
    return pdb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction("photos", mode), out = fn(tx.objectStore("photos"));
        tx.oncomplete = function () { res(out ? out.result : undefined); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error("aborted")); };
      });
    });
  }
  function photosByRef(ref) { return ptx("readonly", function (st) { return st.index("ref").getAll(ref); }); }
  function photoCount() { return ptx("readonly", function (st) { return st.count(); }); }
  function photosByPrefix(prefix) { return ptx("readonly", function (st) { return st.index("ref").getAll(IDBKeyRange.bound(prefix, prefix + "\uffff")); }); }
  function photoGet(id) { return ptx("readonly", function (st) { return st.get(id); }); }
  function photoPut(rec) { return ptx("readwrite", function (st) { return st.put(rec); }); }
  function photoDelete(id) { return ptx("readwrite", function (st) { return st.delete(id); }); }
  function photoClearAll() { return ptx("readwrite", function (st) { return st.clear(); }).catch(function () {}); }
  function photoClearSite(site) {
    return ptx("readwrite", function (st) {
      var rq = st.index("site").openKeyCursor(IDBKeyRange.only(site));
      rq.onsuccess = function () { var c = rq.result; if (c) { st.delete(c.primaryKey); c.continue(); } };
      return rq;
    }).catch(function () {});
  }
  function photoDeleteByPrefix(prefix) {
    return ptx("readwrite", function (st) {
      var rq = st.index("ref").openCursor(IDBKeyRange.bound(prefix, prefix + "￿"));
      rq.onsuccess = function () { var c = rq.result; if (c) { c.delete(); c.continue(); } };
      return rq;
    }).catch(function () {});
  }
  function compressImage(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || 1, h = img.naturalHeight || 1, k = Math.min(1, 1200 / Math.max(w, h));
        var cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        if (cv.toBlob) { cv.toBlob(function (b) { res(b || file); }, "image/jpeg", 0.78); } else { res(file); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  function pickPhoto(ref) {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "environment");
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) { return; }
      compressImage(f).then(function (blob) {
        if (!blob) { toast("That file is not a readable image", true); return null; }
        try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist(); } } catch (e) {}
        return photoPut({ id: uid("p"), site: ref.split("|")[0], ref: ref, blob: blob, at: new Date().toISOString() }).then(function () { toast("Photo saved on this device"); hydratePhotos(); });
      }).catch(function () { toast("Could not save the photo on this device", true); });
    };
    inp.click();
  }
  function photoToolsHtml(ref, flat) {
    return '<div class="item-tools' + (flat ? " flat" : "") + '"><button type="button" class="btn btn-sm no-print" data-photo-pick="' + esc(ref) + '">📷 Add photo</button><div class="thumbs" data-thumbs="' + esc(ref) + '"></div></div>';
  }
  var objUrls = [];
  function hydratePhotos() {
    var boxes = $$("[data-thumbs]");
    if (!boxes.length || !window.indexedDB) { return; }
    objUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    objUrls = [];
    boxes.forEach(function (box) {
      photosByRef(box.getAttribute("data-thumbs")).then(function (list) {
        if (!document.body.contains(box)) { return; }
        box.innerHTML = (list || []).sort(function (a, b) { return a.at < b.at ? -1 : 1; }).map(function (p) {
          var u = URL.createObjectURL(p.blob); objUrls.push(u);
          return '<button type="button" class="thumb" data-photo-view="' + esc(p.id) + '" aria-label="View evidence photo"><img src="' + u + '" alt="Evidence photo"></button>';
        }).join("");
      }).catch(function () {});
    });
  }
  function viewPhoto(id) {
    photoGet(id).then(function (p) {
      if (!p) { return; }
      var u = URL.createObjectURL(p.blob);
      openModal('<h2>Evidence photo</h2><img class="photo-full" src="' + u + '" alt="Evidence photo taken ' + esc(p.at.slice(0, 10)) + '"><p class="small muted">Saved ' + esc(p.at.slice(0, 16).replace("T", " ")) + ' UTC</p><div class="btn-row"><button type="button" class="btn btn-danger" id="ph-del">Delete photo</button><button type="button" class="btn" data-close>Close</button></div>', function () {
        $("#ph-del").addEventListener("click", function () {
          photoDelete(id).then(function () {
            closeModal(); hydratePhotos();
            showUndo("Photo deleted", function () { photoPut(p).then(function () { hydratePhotos(); toast("Photo restored"); }); });
          });
        });
      });
    }).catch(function () { toast("Could not open the photo", true); });
  }
  function nowStamp() {
    var d = new Date();
    return d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, isError) {
    var t = $("#toast");
    t.textContent = msg;
    t.className = "toast" + (isError ? " error" : "");
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  /* ---------- Modal ---------- */
  var lastFocus = null;
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
  function openModal(html, onReady, cls) {
    var root = $("#modal-root");
    if (!$(".modal", root)) { lastFocus = document.activeElement; }
    root.innerHTML = '<div class="modal-back' + (cls ? " " + cls : "") + '" id="modal-back"><div class="modal" role="dialog" aria-modal="true" tabindex="-1">' + html + "</div></div>";
    var m = $(".modal", root), hd = $("h1,h2", m);
    if (hd) { hd.id = "modal-title"; m.setAttribute("aria-labelledby", "modal-title"); } else { m.setAttribute("aria-label", "Dialog"); }
    document.body.classList.add("scroll-lock");
    m.focus();
    $("#modal-back").addEventListener("click", function (e) { if (e.target.id === "modal-back") { closeModal(); } });
    $$("[data-close]", root).forEach(function (b) { b.addEventListener("click", closeModal); });
    document.removeEventListener("keydown", escClose);
    document.addEventListener("keydown", escClose);
    if (cls && /(^| )sheet( |$)/.test(cls)) { bindSwipe(m); }
    if (onReady) { onReady(m); }
  }
  function escClose(e) {
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key !== "Tab") { return; }
    var m = $("#modal-root .modal");
    if (!m) { return; }
    var f = $$(FOCUSABLE, m).filter(function (x) { return x.offsetParent !== null; }), a = document.activeElement;
    if (!f.length) { e.preventDefault(); m.focus(); return; }
    if (!m.contains(a) || a === m) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); return; }
    if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  function closeModal() {
    $("#modal-root").innerHTML = "";
    document.body.classList.remove("scroll-lock");
    document.removeEventListener("keydown", escClose);
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) { lastFocus.focus(); }
    lastFocus = null;
  }
  /* Swipe down on the drag handle (or title) to dismiss a bottom sheet */
  function bindSwipe(m) {
    var grips = $$(".sheet-handle, h2", m).slice(0, 2), y0 = 0, dy = 0, t0 = 0, drag = false;
    function end() {
      if (!drag) { return; }
      drag = false;
      var v = dy / Math.max(1, Date.now() - t0);
      m.style.transition = "transform .2s ease-out";
      if (dy > 110 || (v > 0.6 && dy > 30)) { m.style.transform = "translateY(100%)"; setTimeout(closeModal, 190); } else { m.style.transform = ""; }
    }
    grips.forEach(function (g) {
      g.classList.add("sheet-grip");
      g.addEventListener("pointerdown", function (e) { drag = true; y0 = e.clientY; dy = 0; t0 = Date.now(); m.style.animation = "none"; m.style.transition = "none"; try { g.setPointerCapture(e.pointerId); } catch (x) {} });
      g.addEventListener("pointermove", function (e) { if (!drag) { return; } dy = Math.max(0, e.clientY - y0); m.style.transform = "translateY(" + dy + "px)"; });
      g.addEventListener("pointerup", end);
      g.addEventListener("pointercancel", end);
    });
  }

  function openSheet(html, onReady) { openModal('<div class="sheet-handle" aria-hidden="true" title="Drag down to close"></div>' + html, onReady, "sheet"); }

  /* ---------- Theme ---------- */
  var THEMES = ["system", "light", "dark", "sunlight"];
  var THEME_ICON = { system: "Auto", light: "Light", dark: "Dark", sunlight: "Sun" };
  function getTheme() {
    try { var t = localStorage.getItem("hse.theme"); return THEMES.indexOf(t) !== -1 ? t : "system"; } catch (e) { return "system"; }
  }
  function setTheme(t) { try { localStorage.setItem("hse.theme", t); } catch (e) {} }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var dark = t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    $("#theme-color").setAttribute("content", t === "sunlight" ? "#ffffff" : dark ? "#121821" : "#f6f3ee");
    var label = "Theme: " + t + ". Tap to change.";
    ["#theme-btn", "#side-theme"].forEach(function (s) {
      var b = $(s); if (!b) return;
      b.setAttribute("aria-label", label);
      b.textContent = s === "#side-theme" ? "Theme: " + THEME_ICON[t] : THEME_ICON[t];
    });
  }
  function cycleTheme() {
    var cur = getTheme();
    var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    setTheme(next);
    applyTheme(next);
    toast("Theme: " + next);
  }
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onMq = function () { if (getTheme() === "system") applyTheme("system"); };
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- Density (comfortable / compact) ---------- */
  function getDensity() { try { return localStorage.getItem("hse.density") === "compact" ? "compact" : "comfortable"; } catch (e) { return "comfortable"; } }
  function applyDensity(d) {
    if (d === "compact") { document.documentElement.setAttribute("data-density", "compact"); } else { document.documentElement.removeAttribute("data-density"); }
  }
  function setDensity(d) { try { localStorage.setItem("hse.density", d); } catch (e) {} applyDensity(d); }

  /* ---------- Navigation ---------- */
  var NAV = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "regs", label: "Rules", icon: "⚖" },
    { id: "checklists", label: "Checks", icon: "☑" },
    { id: "tools", label: "Tools", icon: "⚒" },
    { id: "learn", label: "Learn", icon: "🎓" },
    { id: "manage", label: "Manage", icon: "📊" },
    { id: "more", label: "More", icon: "☰" },
    { id: "ptw", label: "Permit-to-Work", icon: "✍" },
    { id: "tbt", label: "Toolbox Talks", icon: "🗣" },
    { id: "incident", label: "Incidents", icon: "⚠" },
    { id: "ppe", label: "PPE & Signs", icon: "⛑" },
    { id: "saved", label: "Saved", icon: "★" },
    { id: "settings", label: "Settings", icon: "⚙" }
  ];
  var BOTTOM = {
    "new": ["home", "regs", "checklists", "learn", "more"],
    senior: ["home", "checklists", "tools", "manage", "more"]
  };
  var TITLES = {
    home: "Home", regs: "Regulations", checklists: "HSE Checklists", tools: "Field Tools", more: "More", ptw: "Permit-to-Work",
    tbt: "Toolbox Talks", incident: "Incidents", ppe: "PPE & Signage", saved: "Saved Items", settings: "Settings", search: "Search",
    learn: "Learn", manage: "Manage"
  };
  function navById(id) { return NAV.filter(function (n) { return n.id === id; })[0]; }

  function navHtml(items, activeTop) {
    return items.map(function (n) {
      var cur = n.id === activeTop ? ' aria-current="page"' : "";
      return '<a class="nav-link" href="#/' + n.id + '"' + cur + '><span class="ico" aria-hidden="true">' + n.icon + "</span><span>" + esc(n.label) + "</span></a>";
    }).join("");
  }
  function renderNav(route) {
    var ids = BOTTOM[ROLE()], active = route;
    if (navById(route) && ids.indexOf(route) === -1) { active = "more"; }
    $("#bottom-nav").innerHTML = navHtml(ids.map(navById), active);
    $("#side-nav").innerHTML = navHtml(NAV.filter(function (x) { return x.id !== "more"; }), route);
  }

  /* ---------- Bookmarks ---------- */
  function getMarks() { return store.get("marks", []); }
  function isMarked(key) { return getMarks().indexOf(key) !== -1; }
  function toggleMark(key) {
    var m = getMarks(), i = m.indexOf(key);
    if (i === -1) { m.push(key); toast("Saved to bookmarks"); } else { m.splice(i, 1); toast("Removed from bookmarks"); }
    store.set("marks", m);
  }
  function markBtn(key) {
    var on = isMarked(key);
    return '<button type="button" class="btn btn-sm no-print" data-mark="' + esc(key) + '" aria-pressed="' + on + '">' + (on ? "★ Saved" : "☆ Save") + "</button>";
  }

  /* ---------- Content index (search + bookmarks) ---------- */
  function buildIndex() {
    var idx = [];
    D.regulatory.forEach(function (r) { idx.push({ key: "regs/" + r.id, type: "Rules", title: r.title, text: r.summary + " " + r.points.join(" ") }); });
    D.checklists.forEach(function (c) { idx.push({ key: "checklists/" + c.id, type: "Checklist", title: c.title + " (" + c.freq + ")", text: c.items.join(" ") }); });
    D.ptw.forEach(function (p) { idx.push({ key: "ptw/" + p.id, type: "Permit", title: p.title, text: p.controls.concat(p.verify, p.stop).join(" ") }); });
    D.tbt.forEach(function (t) { idx.push({ key: "tbt/" + t.id, type: "Talk", title: t.title, text: t.points.join(" ") }); });
    D.emergency.forEach(function (e) { idx.push({ key: "home", type: "Emergency", title: e.name + " " + e.number, text: e.note }); });
    idx.push({ key: "tools/risk", type: "Tool", title: "5x5 Risk Matrix (HIRA)", text: "likelihood severity risk score control" });
    idx.push({ key: "tools/heat", type: "Tool", title: "Heat Stress / Hydration Advisory", text: "temperature humidity heat index flag water midday" });
    idx.push({ key: "tools/ladder", type: "Tool", title: "Ladder 4:1 & Crane Wind Quick Reference", text: "ladder angle ratio crane wind speed" });
    idx.push({ key: "incident", type: "Incident", title: "Incident reporting & 5-Whys", text: D.incident.immediate.join(" ") });
    idx.push({ key: "ppe", type: "PPE", title: "PPE & Signage", text: D.ppe.mandatory.concat(D.ppe.task).map(function (p) { return p.name + " " + p.std; }).join(" ") });
    return idx;
  }
  var INDEX = null;
  function getIndex() { if (!INDEX) { INDEX = buildIndex().concat(EXT.index); } return INDEX; }
  function titleForKey(key) {
    if (key === "learn/glossary") { return "Glossary"; }
    var f = getIndex().filter(function (i) { return i.key === key; })[0];
    return f ? f.title : key;
  }

  /* ---------- Views ---------- */
  var views = {};

  function pageHead(title, sub) {
    return '<div class="page-head"><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>";
  }

  /* ---------- Checklist state (per site, per period) ---------- */
  var CF = "all", TF = "all";
  var CL_FREQS = ["Daily", "Weekly", "Monthly", "Audit", "Review"];
  var CL_GROUPS = { Daily: "Daily", Weekly: "Weekly", Monthly: "Monthly", Audit: "Audit readiness", Review: "Management reviews" };
  function dailyChecklists() { return D.checklists.filter(function (c) { return c.freq === "Daily"; }); }
  function weekKey(d) {
    var dt = new Date(d + "T00:00:00");
    dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
    return ymd(dt);
  }
  function periodKey(c, dateKey) {
    return c.id + "|" + (c.freq === "Weekly" ? weekKey(dateKey) : c.freq === "Monthly" ? dateKey.slice(0, 7) : dateKey);
  }
  function checkState(c, dateKey, id) {
    var all = sgetFor(id || siteId(), "checks", {}), k = periodKey(c, dateKey || today());
    return { key: k, done: all[k] || [] };
  }
  function readiness(id) {
    var list = dailyChecklists(), total = 0, done = 0, d = today();
    list.forEach(function (c) { total += c.items.length; done += checkState(c, d, id).done.length; });
    return { pct: total ? Math.round((done / total) * 100) : 0, done: done, total: total };
  }
  function itemRef(c, i) { return siteId() + "|" + checkState(c, today()).key + "#" + i; }
  function flagsFor(c) { return sget("flags", {})[checkState(c, today()).key] || []; }
  function setChecked(c, i, on) {
    var all = sget("checks", {}), k = checkState(c, today()).key, arr = (all[k] || []).slice(), pos = arr.indexOf(i);
    if (on && pos === -1) { arr.push(i); }
    if (!on && pos !== -1) { arr.splice(pos, 1); }
    all[k] = arr; sset("checks", all);
  }
  function setFlag(c, i, on) {
    var all = sget("flags", {}), k = checkState(c, today()).key, arr = (all[k] || []).slice(), pos = arr.indexOf(i);
    if (on && pos === -1) { arr.push(i); }
    if (!on && pos !== -1) { arr.splice(pos, 1); }
    if (arr.length) { all[k] = arr; } else { delete all[k]; }
    sset("flags", all);
  }
  function flagDialog(c, i, done) {
    openModal('<h2>Log defect</h2><form id="fl-form"><p class="small muted">' + esc(c.items[i]) + '</p>' +
      '<div class="field"><label for="fl-t">Defect or finding</label><textarea id="fl-t" required placeholder="What is wrong, and where?"></textarea></div>' +
      '<div class="field-row"><div class="field"><label for="fl-s">Severity</label><select id="fl-s"><option>Low</option><option selected>Medium</option><option>High</option><option>Critical</option></select></div>' +
      '<div class="field"><label for="fl-d">Due date</label><input id="fl-d" type="date" value="' + addDays(today(), 7) + '"></div></div>' +
      '<div class="field"><label for="fl-o">Action owner</label><input id="fl-o" type="text" autocomplete="off"></div>' +
      '<div class="btn-row"><button type="submit" class="btn btn-primary">Save to action register</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
      $("#fl-t").focus();
      $("#fl-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var t = $("#fl-t").value.trim();
        if (!t) { toast("Describe the defect", true); return; }
        setFlag(c, i, true); setChecked(c, i, false);
        addAction({ title: t, src: c.title + " (item " + (i + 1) + ")", sev: $("#fl-s").value, owner: $("#fl-o").value.trim(), due: $("#fl-d").value, ref: itemRef(c, i) });
        closeModal(); toast("Defect added to the action register");
        if (done) { done(); } else { render(); }
      });
    });
  }
  function guideHtml(g, open) {
    if (!g) { return ""; }
    return '<details class="acc"' + (open ? " open" : "") + '><summary><span class="acc-title">What good looks like, and what to do if it fails</span></summary><div class="acc-body">' +
      "<h3>What good looks like</h3><ul>" + g.good.map(li).join("") + "</ul><h3>If it fails</h3><ul>" + g.fail.map(li).join("") + "</ul>" +
      (g.evidence ? '<p class="small"><strong>Evidence to keep:</strong> ' + esc(g.evidence) + "</p>" : "") + "</div></details>";
  }

  /* Multilingual toolbox talk cards */
  var LANGS = [["ar", "العربية"], ["hi", "हिन्दी"], ["ur", "اردو"]];
  var tbtLang = "";
  function tbtLangHtml(t) {
    var X = window.HSE_X, tr = X && X.tbtLang && X.tbtLang[t.id];
    if (!tr) { return ""; }
    var rtl = tbtLang === "ar" || tbtLang === "ur";
    return '<div class="card"><h2>Brief the crew in their language</h2><p class="small muted">Arabic, Hindi and Urdu versions of the same points. Ask a fluent speaker to check the wording before formal use.</p>' +
      '<div class="chips no-print" role="group" aria-label="Language">' + LANGS.map(function (l) {
        return '<button type="button" class="chip" lang="' + l[0] + '" aria-pressed="' + (tbtLang === l[0]) + '" data-tbt-lang="' + l[0] + '">' + l[1] + "</button>";
      }).join("") + "</div>" +
      (tbtLang && tr[tbtLang] ? '<ol class="lang-list' + (rtl ? " rtl" : "") + '" lang="' + tbtLang + '"' + (rtl ? ' dir="rtl"' : "") + ">" + tr[tbtLang].map(li).join("") + "</ol>" : '<p class="small muted" style="margin:8px 0 0">Choose a language to show the points.</p>') + "</div>";
  }

  /* ---------- v2026.4 visual craft helpers ---------- */
  function showUndo(msg, undoFn) {
    var st = $("#toast-stack"), el = document.createElement("div"), done = false;
    el.className = "toast undo"; el.setAttribute("role", "status");
    el.innerHTML = '<span class="ut-msg">' + esc(msg) + '</span><button type="button" class="btn btn-sm ut-btn">Undo</button><span class="ut-bar" aria-hidden="true"></span>';
    function rm() { if (el.parentNode) { el.parentNode.removeChild(el); } }
    var timer = setTimeout(function () { done = true; rm(); }, 5000);
    $(".ut-btn", el).addEventListener("click", function () {
      if (done) { return; }
      done = true; clearTimeout(timer); rm();
      try { undoFn(); } catch (e) { if (window.console) { console.error(e); } }
    });
    st.appendChild(el);
    var all = $$(".toast.undo", st);
    while (all.length > 3) { var old = all.shift(); if (old.parentNode) { old.parentNode.removeChild(old); } }
  }
  var SEVS = { Critical: ["✖", "critical"], High: ["▲", "high"], Medium: ["◆", "medium"], Low: ["●", "low"] };
  function sevTag(level) {
    var s = SEVS[level] || SEVS.Medium;
    return '<span class="badge sev-' + s[1] + '"><span class="si" aria-hidden="true">' + s[0] + "</span>" + esc(SEVS[level] ? level : "Medium") + "</span>";
  }
  function sevClass(level) { return "sev-" + (SEVS[level] || SEVS.Medium)[1]; }
  function ringSvg(segs, center, label, size) {
    var C = 2 * Math.PI * 40, off = 0, out = "";
    segs.forEach(function (g) {
      var len = C * Math.max(0, Math.min(1, g.v));
      if (len > 0.5) { out += '<circle class="rg-seg ' + g.cls + '" cx="50" cy="50" r="40" stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>'; off += len; }
    });
    return '<svg class="ring-svg" viewBox="0 0 100 100" width="' + (size || 96) + '" height="' + (size || 96) + '" role="img" aria-label="' + esc(label) + '"><g transform="rotate(-90 50 50)"><circle class="rg-track" cx="50" cy="50" r="40"/>' + out + '</g><text x="50" y="50" class="rg-text" text-anchor="middle" dominant-baseline="central">' + esc(center) + "</text></svg>";
  }
  function chipsHtml(items, cur, attr, label) {
    return '<div class="chips no-print" role="group" aria-label="' + esc(label) + '">' + items.map(function (t) {
      return '<button type="button" class="chip" aria-pressed="' + (t[0] === cur) + '" ' + attr + '="' + esc(t[0]) + '">' + esc(t[1]) + "</button>";
    }).join("") + "</div>";
  }
  function initChips() {
    $$(".chips").forEach(function (c) {
      function upd() {
        var max = c.scrollWidth - c.clientWidth, x = Math.abs(c.scrollLeft);
        c.classList.toggle("fade-start", x > 4); c.classList.toggle("fade-end", max > 4 && x < max - 4);
      }
      c.addEventListener("scroll", upd, { passive: true });
      var sel = $('[aria-pressed="true"],[aria-selected="true"]', c);
      if (sel && c.scrollWidth > c.clientWidth) {
        var cr = c.getBoundingClientRect(), sr = sel.getBoundingClientRect();
        if (sr.left < cr.left + 8 || sr.right > cr.right - 8) { c.scrollLeft += sr.left - cr.left - 16; }
      }
      upd();
    });
  }
  var EMPTY_ART = {
    flag: '<path d="M16 54V10" /><path d="M16 12h30l-6 10 6 10H16"/>',
    cert: '<rect x="10" y="12" width="44" height="34" rx="4"/><path d="M18 22h28M18 30h18"/><circle cx="44" cy="46" r="7"/><path d="M40 52l-3 9 7-4 7 4-3-9"/>',
    clip: '<rect x="14" y="10" width="36" height="46" rx="5"/><path d="M24 10V7h16v3"/><path d="M22 28l5 5 10-11M22 44h20"/>',
    site: '<path d="M8 56h48M14 56V22l18-10 18 10v34"/><path d="M24 56V40h16v16M24 30h4M36 30h4"/>',
    warn: '<path d="M32 8L58 54H6z"/><path d="M32 26v14M32 46v2"/>'
  };
  function emptyState(kind, title, text, cta) {
    return '<div class="empty-state"><div class="es-art" aria-hidden="true"><svg viewBox="0 0 64 64" width="72" height="72" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + (EMPTY_ART[kind] || EMPTY_ART.clip) + "</svg></div><h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>" +
      (cta ? '<button type="button" class="btn btn-primary" data-cta="' + esc(cta[1]) + '">' + esc(cta[0]) + "</button>" : "") + "</div>";
  }
  function runCta(k) {
    if (k === "defect") { quickDefect(); return; }
    if (k === "nm") { quickNearMiss(); return; }
    if (k.indexOf("focus:") === 0) {
      var t = $(k.slice(6));
      if (!t) { return; }
      var d = t.closest("details"); if (d) { d.open = true; }
      t.scrollIntoView({ block: "center" }); t.focus();
    }
  }

  /* Unified search (guides, glossary, checklists, talks, action register) */
  function reEsc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function hl(text, terms) {
    if (!terms.length) { return esc(text); }
    var re = new RegExp("(" + terms.map(reEsc).join("|") + ")", "gi");
    return String(text).split(re).map(function (p, i) { return i % 2 ? "<mark>" + esc(p) + "</mark>" : esc(p); }).join("");
  }
  function snippet(text, terms) {
    text = String(text || "");
    var low = text.toLowerCase(), pos = -1;
    terms.forEach(function (t) { var i = low.indexOf(t); if (i !== -1 && (pos === -1 || i < pos)) { pos = i; } });
    if (pos === -1) { return esc(text.slice(0, 90)) + (text.length > 90 ? "…" : ""); }
    var a = Math.max(0, pos - 40), b = Math.min(text.length, pos + 80);
    return (a ? "…" : "") + hl(text.slice(a, b), terms) + (b < text.length ? "…" : "");
  }
  function searchResults(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean), res = [];
    if (!terms.length) { return { terms: terms, res: res }; }
    var items = getIndex().concat(getActions().map(function (a) {
      return { key: "manage/actions", type: "Action", title: a.title, text: [a.owner, a.src, a.status, a.sev, a.due].filter(Boolean).join(" ") };
    }));
    items.forEach(function (it) {
      var hay = (it.title + " " + it.text).toLowerCase(), score = 0, ok = true;
      terms.forEach(function (t) {
        if (hay.indexOf(t) === -1) { ok = false; }
        if (it.title.toLowerCase().indexOf(t) !== -1) { score += 3; } else { score += 1; }
      });
      if (ok) { res.push({ it: it, score: score }); }
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return { terms: terms, res: res };
  }
  function resultRow(it, terms) {
    return '<a class="row-link" href="#/' + esc(it.key) + '"><span class="grow"><strong>' + hl(it.title, terms) + '</strong><br><span class="small muted">' + snippet(it.text, terms) + '</span></span><span class="badge neutral">' + esc(it.type) + '</span><span class="chev" aria-hidden="true">›</span></a>';
  }
  function openSearch(q0) {
    openModal('<h2 class="visually-hidden">Search</h2><form id="so-form" role="search"><label class="visually-hidden" for="so-q">Search guides, glossary, checklists, talks and actions</label><div class="so-field"><span aria-hidden="true">🔍</span><input id="so-q" type="search" placeholder="Search guides, glossary, actions&hellip;" autocomplete="off" value="' + esc(q0 || "") + '"></div></form><div id="so-res" aria-live="polite"></div><div class="btn-row"><button type="button" class="btn" data-close>Close</button></div>', function (m) {
      var inp = $("#so-q", m), box = $("#so-res", m);
      function draw() {
        var q = inp.value.trim(), r = searchResults(q);
        box.innerHTML = !q ? '<p class="small muted">Searches guides, glossary, checklists, toolbox talks and your action register. Try "scaffold", "PTW" or "heat".</p>' :
          r.res.length ? '<p class="small muted">' + r.res.length + " result" + (r.res.length === 1 ? "" : "s") + '</p><div class="card list-card so-list">' + r.res.slice(0, 30).map(function (x) { return resultRow(x.it, r.terms); }).join("") + "</div>" :
            '<p class="small muted">No matches. Try a shorter or different word.</p>';
      }
      inp.addEventListener("input", draw); draw(); inp.focus();
      $("#so-form", m).addEventListener("submit", function (e) { e.preventDefault(); var a = $("#so-res a", m); if (a) { a.click(); } });
      box.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a")) { closeModal(); } });
    }, "search-sheet");
  }

  /* ---------- v2026.3 field helpers ---------- */
  function buzz() { try { if (navigator.vibrate) { navigator.vibrate(10); } } catch (e) {} }
  function shareText(title, text) {
    function wa() {
      if (!navigator.onLine) { copyText(text, "Offline: summary copied. Paste it into WhatsApp or email."); return; }
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
    }
    if (navigator.share) {
      navigator.share({ title: title, text: text }).catch(function (e) { if (!e || e.name !== "AbortError") { wa(); } });
    } else { wa(); }
  }
  function actionText(a) {
    return ["DEFECT / ACTION - " + siteName(), "Date: " + (a.opened || today()), "Severity: " + (a.sev || "Medium"), "Issue: " + a.title,
      a.src ? "Source: " + a.src : "", "Owner: " + (a.owner || "not assigned"), "Due: " + (a.due || "not set"), "Status: " + (a.status || "Open")].filter(Boolean).join("\n");
  }

  /* Midday break banner (UAE: 15 Jun to 15 Sep, 12:30 to 15:00 GST) */
  function gstNow() {
    var o = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = +p.value; });
    return { m: o.month, d: o.day, mins: o.hour * 60 + o.minute };
  }
  function middayLive() {
    var prev = store.get("middayPreview", false), g = gstNow();
    var season = (g.m > 6 || (g.m === 6 && g.d >= 15)) && (g.m < 9 || (g.m === 9 && g.d <= 15));
    if (!season && !prev) { return null; }
    var mins = prev ? 13 * 60 : g.mins, S = 750, E = 900;
    var ph = mins < S ? "before" : mins < E ? "now" : "after";
    return { phase: ph, left: ph === "before" ? S - mins : E - mins, preview: prev };
  }
  function fmtLeft(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + " h " : "") + r + " min"; }
  function middayBanner() {
    var m = middayLive();
    if (!m) { return ""; }
    var tag = m.preview ? " (preview)" : "";
    var cls = m.phase === "now" ? "danger" : m.phase === "before" ? "warn" : "tip";
    var msg = m.phase === "now" ? "<strong>⛔ Midday break in force" + tag + "</strong>No work in direct sun or open areas until 3:00 PM GST. " + fmtLeft(m.left) + " remaining." :
      m.phase === "before" ? "<strong>☀ Midday break today" + tag + "</strong>No outdoor work in direct sun 12:30 PM to 3:00 PM GST. Starts in " + fmtLeft(m.left) + ". Plan shade, water and shifts now." :
        "<strong>✔ Midday break over for today" + tag + "</strong>The ban runs 12:30 PM to 3:00 PM GST until 15 September.";
    return '<div class="callout ' + cls + '" id="midday-banner" role="status">' + msg + "</div>";
  }

  /* Bento dashboard tiles */
  function homeCounts() {
    var t = today(), m = t.slice(0, 7), lim = addDays(t, 30), exp = 0, soon = 0;
    var open = getActions().filter(function (a) { return a.status !== "Closed"; });
    var over = open.filter(function (a) { return a.due && a.due < t; }).length;
    sget("docs", []).forEach(function (d) { if (!d.exp) { return; } if (d.exp < t) { exp++; } else if (d.exp <= lim) { soon++; } });
    var nm = sget("nearmiss", []).filter(function (e) { return String(e.date).slice(0, 7) === m; }).length;
    return { open: open.length, overdue: over, exp: exp, soon: soon, nm: nm, ready: readiness() };
  }
  function bentoHtml() {
    var c = homeCounts(), r = c.ready;
    var status = r.pct >= 90 ? ["success", "✔ Ready", "Daily checks nearly complete."] :
      r.pct >= 40 ? ["warning", "◔ In progress", "Finish today's daily checklists."] : ["danger", "✖ Not started", "Daily checks have not been completed yet."];
    function tile(href, v, l, tone) { return '<a class="mtile' + (tone ? " t-" + tone : "") + '" href="#/' + href + '"><span class="v">' + v + '</span><span class="l">' + l + "</span></a>"; }
    return '<div class="bento"><div class="bento-grid"><div class="hero-tile"><div class="readiness">' +
      ringSvg([{ v: r.pct / 100, cls: r.pct >= 90 ? "rg-ok" : r.pct >= 40 ? "rg-warn" : "rg-bad" }], r.pct + "%", r.pct + " percent of today's daily checks complete", 104) +
      '<div><span class="badge ' + status[0] + '">' + status[1] + '</span><p class="small muted" style="margin:8px 0">' + status[2] + " " + r.done + " of " + r.total + ' items done today.</p>' +
      '<a class="btn btn-sm btn-primary" href="#/checklists">Open checklists</a></div></div></div>' +
      '<div class="tiles">' + tile("manage/actions", c.open, "Open actions", "") + tile("manage/actions", c.overdue, "Overdue actions", c.overdue ? "danger" : "") +
      tile("manage/docs", c.exp + c.soon, "Documents to renew", c.exp ? "danger" : c.soon ? "warning" : "") + tile("incident", c.nm, "Near misses this month", "") + "</div></div></div>";
  }

  /* Quick-log bottom sheet */
  function openQuickLog() {
    openSheet('<h2>Quick log</h2><div class="qlog-grid">' +
      '<button type="button" class="qlog-btn" data-ql="defect"><span class="qi" aria-hidden="true">⚑</span>Log defect</button>' +
      '<button type="button" class="qlog-btn" data-ql="nm"><span class="qi" aria-hidden="true">⚠</span>Near miss</button>' +
      '<button type="button" class="qlog-btn" data-ql="stop"><span class="qi" aria-hidden="true">⛔</span>Stop-work notice</button>' +
      '<button type="button" class="qlog-btn" data-ql="sos"><span class="qi" aria-hidden="true">☎</span>Emergency numbers</button></div>' +
      '<div class="btn-row"><button type="button" class="btn" data-close>Close</button></div>', function (m) {
      $$("[data-ql]", m).forEach(function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-ql");
          if (k === "defect") { quickDefect(); } else if (k === "nm") { quickNearMiss(); }
          else if (k === "stop") { closeModal(); location.hash = "#/learn/templates/stopwork"; } else { quickSos(); }
        });
      });
    });
  }
  function quickDefect() {
    openSheet('<h2>Log defect</h2><form id="qd-form"><div class="field"><label for="qd-t">What is wrong?</label><textarea id="qd-t" required></textarea></div>' +
      '<div class="field"><label for="qd-l">Location</label><input id="qd-l" type="text" autocomplete="off"></div>' +
      '<div class="field-row"><div class="field"><label for="qd-s">Severity</label><select id="qd-s"><option>Low</option><option selected>Medium</option><option>High</option><option>Critical</option></select></div><div class="field"><label for="qd-d">Due date</label><input id="qd-d" type="date" value="' + addDays(today(), 7) + '"></div></div>' +
      '<div class="field"><label for="qd-o">Action owner</label><input id="qd-o" type="text" autocomplete="off"></div>' +
      '<div class="btn-row"><button type="submit" class="btn btn-primary">Save to action register</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
      $("#qd-t").focus();
      $("#qd-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var t = $("#qd-t").value.trim(); if (!t) { toast("Describe the defect", true); return; }
        var l = $("#qd-l").value.trim();
        addAction({ title: t, sev: $("#qd-s").value, due: $("#qd-d").value, owner: $("#qd-o").value.trim(), src: "Quick log" + (l ? " - " + l : "") });
        closeModal(); toast("Defect added to the action register"); render();
      });
    });
  }
  function quickNearMiss() {
    openSheet('<h2>Log near miss</h2><form id="qn-form"><div class="field-row"><div class="field"><label for="qn-d">Date</label><input id="qn-d" type="date" value="' + today() + '"></div><div class="field"><label for="qn-l">Location</label><input id="qn-l" type="text" autocomplete="off"></div></div>' +
      '<div class="field"><label for="qn-t">What happened?</label><textarea id="qn-t" required></textarea></div><div class="field"><label for="qn-a">Immediate action</label><textarea id="qn-a"></textarea></div>' +
      '<div class="btn-row"><button type="submit" class="btn btn-primary">Save near miss</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
      $("#qn-t").focus();
      $("#qn-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var t = $("#qn-t").value.trim(); if (!t) { toast("Describe what happened", true); return; }
        var l = sget("nearmiss", []); l.push({ date: $("#qn-d").value || today(), loc: $("#qn-l").value.trim(), desc: t, act: $("#qn-a").value.trim(), at: nowStamp() });
        if (sset("nearmiss", l)) { closeModal(); toast("Near miss saved"); render(); }
      });
    });
  }
  function quickSos() {
    openSheet('<h2>Emergency numbers</h2><div class="stack">' + D.emergency.map(function (e) {
      return '<a class="btn btn-block sos-row tone-' + esc(e.tone) + '" href="tel:' + esc(e.number) + '"><strong>' + esc(e.number) + "</strong> &nbsp;" + esc(e.name) + '<br><span class="small">' + esc(e.note) + "</span></a>";
    }).join("") + '</div><div class="btn-row"><button type="button" class="btn" data-close>Close</button></div>');
  }
  function openRoleSheet() {
    var role = ROLE();
    openSheet('<h2>Your role</h2><div class="stack">' + [["new", "New officer", "Learning path, guided inspections, quizzes"], ["senior", "Senior officer", "KPIs, registers, contractors, management documents"]].map(function (x) {
      return '<button type="button" class="btn btn-block sheet-opt' + (role === x[0] ? " btn-primary" : "") + '" data-role-pick="' + x[0] + '" aria-pressed="' + (role === x[0]) + '"><span><strong>' + x[1] + '</strong><br><span class="small">' + x[2] + "</span></span></button>";
    }).join("") + '</div><div class="btn-row"><button type="button" class="btn" data-close>Close</button></div>', function (m) {
      $$("[data-role-pick]", m).forEach(function (b) {
        b.addEventListener("click", function () { store.set("role", b.getAttribute("data-role-pick")); closeModal(); render(); toast(ROLE() === "senior" ? "Senior officer mode" : "New officer mode"); });
      });
    });
  }
  function renderPills() {
    var s = $("#pill-site"), r = $("#pill-role"), rn = ROLE() === "senior" ? "Senior officer" : "New officer";
    if (s) { s.textContent = "📍 " + siteName() + " ▾"; s.setAttribute("aria-label", "Site: " + siteName() + ". Open site switcher."); }
    if (r) { r.textContent = "👤 " + rn + " ▾"; r.setAttribute("aria-label", "Role: " + rn + ". Change role."); }
  }
  function setTopbarH() { var t = $(".topbar"); if (t) { document.documentElement.style.setProperty("--topbar-h", t.offsetHeight + "px"); } }

  /* Signature pad (touch, pen or mouse; saved as small PNGs) */
  var SIGN = {};
  function signHtml(ctx) {
    return '<div class="sign-box no-print" data-sign="' + ctx + '"><h3>Attendee sign-in</h3>' +
      '<div class="field"><label for="sg-n-' + ctx + '">Name</label><input id="sg-n-' + ctx + '" type="text" maxlength="60" autocomplete="off" data-sign-name></div>' +
      '<canvas class="sign-canvas" width="480" height="160" data-sign-canvas role="img" aria-label="Signature pad. Draw your signature with a finger or mouse."></canvas>' +
      '<div class="btn-row"><button type="button" class="btn btn-sm" data-sign-clear>Clear pad</button><button type="button" class="btn btn-sm btn-primary" data-sign-add>Add signature</button></div>' +
      '<div class="sign-list" data-sign-list></div></div>';
  }
  function signTake(ctx) { var l = SIGN[ctx] || []; SIGN[ctx] = []; return l; }
  function signedHtml(list) {
    if (!list || !list.length) { return ""; }
    return '<div class="sign-list">' + list.map(function (s) { return '<span class="sign-item"><img src="' + esc(s.sig) + '" alt="Signature of ' + esc(s.name) + '"><span class="small">' + esc(s.name) + "</span></span>"; }).join("") + "</div>";
  }
  function bindSigns() {
    $$("[data-sign]").forEach(function (box) {
      var key = box.getAttribute("data-sign"), cv = $("[data-sign-canvas]", box), g = cv.getContext("2d"), nameEl = $("[data-sign-name]", box), drawing = false, drawn = false;
      function reset() { g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = "#111"; g.lineWidth = 3; g.lineCap = "round"; g.lineJoin = "round"; drawn = false; }
      function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
      function list() {
        var l = SIGN[key] || [], el = $("[data-sign-list]", box);
        el.innerHTML = l.map(function (s, i) {
          return '<span class="sign-item"><img src="' + esc(s.sig) + '" alt="Signature of ' + esc(s.name) + '"><span class="small">' + esc(s.name) + '</span><button type="button" class="btn btn-sm btn-ghost" data-sign-rm="' + i + '" aria-label="Remove signature of ' + esc(s.name) + '">Remove</button></span>';
        }).join("");
        $$("[data-sign-rm]", box).forEach(function (b) { b.addEventListener("click", function () { SIGN[key].splice(+b.getAttribute("data-sign-rm"), 1); list(); }); });
      }
      function add() {
        var n = nameEl.value.trim();
        if (!n) { toast("Enter the attendee's name", true); nameEl.focus(); return; }
        if (!drawn) { toast("Sign in the box first", true); return; }
        (SIGN[key] = SIGN[key] || []).push({ name: n, sig: cv.toDataURL("image/png") });
        nameEl.value = ""; reset(); list(); toast("Signature added");
      }
      reset();
      cv.addEventListener("pointerdown", function (e) {
        e.preventDefault(); drawing = true;
        try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        var p = pt(e); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 0.1, p[1]); g.stroke(); drawn = true;
      });
      cv.addEventListener("pointermove", function (e) { if (!drawing) { return; } var p = pt(e); g.lineTo(p[0], p[1]); g.stroke(); });
      ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function () { drawing = false; }); });
      $("[data-sign-clear]", box).addEventListener("click", reset);
      $("[data-sign-add]", box).addEventListener("click", add);
      nameEl.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } });
      list();
    });
  }

  function openSiteSwitcher() {
    openSheet('<h2>Switch site</h2><p class="small muted">Each site keeps its own checklists, logs, actions and documents.</p><div class="stack">' + getSites().map(function (x) {
      return '<button type="button" class="btn btn-block' + (x.id === siteId() ? " btn-primary" : "") + '" data-site-go="' + esc(x.id) + '">' + esc(x.name) + (x.id === siteId() ? " (current)" : "") + "</button>";
    }).join("") + '</div><div class="btn-row"><a class="btn" href="#/manage/sites" data-close>Add or manage sites</a><button type="button" class="btn" data-close>Close</button></div>', function (m) { bindSiteGo(m); });
  }
  function bindSiteGo(root) {
    $$("[data-site-go]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        setSite(b.getAttribute("data-site-go"));
        if ($("#modal-root .modal")) { closeModal(); }
        render(); toast("Site: " + siteName());
      });
    });
  }

  views.home = function () {
    var r = readiness(), role = ROLE();
    var status = r.pct >= 90 ? ["success", "✔ Ready", "Daily checks nearly complete."] :
      r.pct >= 40 ? ["warning", "◔ In progress", "Finish today's daily checklists."] :
        ["danger", "✖ Not started", "Daily checks have not been completed yet."];
    var marks = getMarks();
    var firstRun = !store.get("onboarded", false);
    var h = '<section class="hero"><h1>2026 Dubai Safety Officer Working Guide</h1>' +
      "<p>Fast, offline field reference for HSE on Dubai sites.</p>" +
      '<div class="search-wrap"><span class="ico" aria-hidden="true">🔍</span>' +
      '<form id="home-search" role="search"><label for="q" class="visually-hidden">Search all guides</label>' +
      '<input id="q" type="search" placeholder="Search guides, permits, checklists&hellip;" autocomplete="off"></form></div></section>';

    h += middayBanner();

    if (firstRun) {
      h += '<div class="callout tip" id="onboard"><div><strong>Quick tip</strong>Tap the role pill at the top to choose <em>New officer</em> (learning path, guided inspections) or <em>Senior officer</em> (KPIs, registers, management documents), and the site pill to switch sites. The + button logs a defect or near miss in one tap. Emergency numbers are always at the top, and everything works offline and is saved on this device.</div>' +
        '<button type="button" class="btn btn-sm" id="onboard-ok">Got it</button></div>';
    }

    h += '<div class="section-title"><h2>Emergency numbers</h2></div><div class="sos-grid">' +
      D.emergency.map(function (e) {
        return '<a class="sos-tile tone-' + e.tone + '" href="tel:' + esc(e.number) + '" aria-label="Call ' + esc(e.name) + " " + esc(e.number) + '">' +
          '<span class="n">' + esc(e.number) + '</span><span class="t">' + esc(e.name) + '</span><span class="d">' + esc(e.note) + "</span></a>";
      }).join("") + "</div>";

    h += '<div class="section-title"><h2>Daily safety readiness</h2></div>' + bentoHtml();

    if (EXT.homeExtra) {
      try { h += EXT.homeExtra(role); } catch (e) { if (window.console) { console.error(e); } }
    }

    h += '<div class="section-title"><h2>Midday break</h2></div>' + middayCard();

    var quick = role === "senior" ?
      [["manage/kpi", "📊 KPI calculators", "LTIFR, TRIR, severity"],
       ["manage/actions", "☑ Action register", "Owners, due dates, closure"],
       ["manage/docs", "📅 Document tracker", "Certificates and expiry"],
       ["tools/risk", "⚒ Risk matrix", "Score likelihood x severity"],
       ["incident", "⚠ Incident workflow", "Report & investigate"],
       ["ptw", "✍ Permit-to-Work", "Controls & stop-work triggers"]] :
      [["learn/inspect", "🔎 Guided inspection", "Step-by-step with prompts"],
       ["learn/first90", "🎓 First 90 days", "Your starting plan"],
       ["tools/risk", "⚒ Risk matrix", "Score likelihood x severity"],
       ["tools/heat", "☀ Heat advisory", "Flag & hydration guidance"],
       ["ptw", "✍ Permit-to-Work", "Controls & stop-work triggers"],
       ["tbt", "🗣 Toolbox talks", "5-minute talks, 4 languages"]];
    h += '<div class="section-title"><h2>Quick access</h2></div><div class="grid grid-3">' + quick.map(function (q) {
      return '<a class="card card-link" href="#/' + q[0] + '"><h3>' + q[1] + '</h3><p class="small muted" style="margin:0">' + q[2] + "</p></a>";
    }).join("") + "</div>";

    h += '<div class="section-title"><h2>Bookmarks</h2></div>';
    if (!marks.length) {
      h += '<div class="empty">No bookmarks yet. Tap "Save" on any guide to keep it here.</div>';
    } else {
      h += '<div class="card list-card">' + marks.map(function (k) {
        return '<a class="row-link" href="#/' + esc(k) + '"><span class="grow">' + esc(titleForKey(k)) + '</span><span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>";
    }
    return h;
  };

  function middayState() {
    var d = new Date(), y = d.getFullYear();
    var start = new Date(y, 5, 15), end = new Date(y, 8, 15, 23, 59, 59);
    var inSeason = d >= start && d <= end;
    var next = d > end ? new Date(y + 1, 5, 15) : start;
    return { inSeason: inSeason, nextYear: next.getFullYear() };
  }
  function middayCard() {
    var s = middayState();
    var msg = s.inSeason
      ? '<span class="badge danger">⛔ Active today</span> No work under direct sun or in open areas 12:30 PM - 3:00 PM.'
      : '<span class="badge info">ℹ Off-season</span> Next ban starts 15 June ' + s.nextYear + ". Plan shade, water and shifts early.";
    return '<div class="card"><p>' + msg + '</p><p class="small muted" style="margin:0">Annual rule: 15 June to 15 September, 12:30 PM to 3:00 PM. Report violations to MOHRE 600590000.</p></div>';
  }

  /* Regulations */
  views.regs = function (param) {
    if (param) {
      var r = D.regulatory.filter(function (x) { return x.id === param; })[0];
      if (!r) return notFound();
      var h = '<p><a href="#/regs">&larr; All regulations</a></p>' + pageHead(r.title, r.summary) + '<div class="btn-row">' + markBtn("regs/" + r.id) +
        '<button type="button" class="btn btn-sm no-print" data-print>Print</button></div>' +
        '<div class="card"><ul>' + r.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>" +
        '<div class="callout warn"><strong>Verify</strong>' + esc(r.verify) + "</div>";
      if (r.id === "reg-midday") h += heatSection();
      return h;
    }
    return pageHead("Dubai & UAE Regulatory Framework", "Key requirements at a glance. Tap an item for details.") +
      '<div class="card list-card">' + D.regulatory.map(function (r) {
        return '<a class="row-link" href="#/regs/' + r.id + '"><span class="grow"><strong>' + esc(r.title) + '</strong><br><span class="small muted">' + esc(r.summary) + '</span></span><span class="badge neutral">' + esc(r.badge) + '</span><span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>" +
      '<div class="callout warn"><strong>Important</strong>' + esc(D.meta.disclaimer) + "</div>";
  };

  function heatSection() {
    return '<div class="section-title"><h2>Heat Stress flag system</h2></div>' +
      '<p class="small muted">Colour flags guide work-rest and hydration. Use measured WBGT where your site has a monitor; otherwise use the advisory tool in Field Tools.</p>' +
      D.heatFlags.map(function (f) {
        return '<div class="flag-row"><span class="flag-dot" style="background:' + f.color + '" aria-hidden="true"></span><div><strong>' + esc(f.name) + " flag</strong> <span class=\"badge neutral\">" + esc(f.range) + '</span><br><span class="small">' + esc(f.action) + "</span></div></div>";
      }).join("") +
      '<div class="section-title"><h2>Heat illness: recognise and act</h2></div>' +
      D.heatSymptoms.map(function (s) {
        return '<div class="card"><h3>' + esc(s.name) + '</h3><p><strong>Signs:</strong> ' + esc(s.signs) + '</p><p style="margin:0"><strong>Action:</strong> ' + esc(s.action) + "</p></div>";
      }).join("") +
      '<div class="card"><h3>Hydration protocol</h3><ul><li>Cool drinking water within easy reach of every worker.</li><li>About 250 ml every 15 to 20 minutes in hot conditions; do not wait for thirst.</li><li>Electrolyte drinks for long hot shifts.</li><li>Acclimatise new workers gradually over the first days.</li><li>Check urine colour: pale is good, dark means drink more.</li></ul></div>';
  }

  /* Checklists */
  views.checklists = function (param) {
    var d = today();
    if (param) {
      var c = D.checklists.filter(function (x) { return x.id === param; })[0];
      if (!c) { return notFound(); }
      var X = window.HSE_X, st = checkState(c, d), flags = flagsFor(c), pct = Math.round(st.done.length / c.items.length * 100);
      var h = '<p><a href="#/checklists">&larr; All checklists</a></p>' + pageHead(c.title, c.freq + " checklist - " + siteName()) +
        '<div class="sticky-progress" role="status"><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Progress"><div style="width:' + pct + '%"></div></div>' +
        '<p class="sp-text"><strong id="cl-count">' + st.done.length + "/" + c.items.length + " checked</strong> &middot; " + flags.length + " defect" + (flags.length === 1 ? "" : "s") + "</p></div>" +
        (X && X.guides ? guideHtml(X.guides[c.id], false) : "") +
        '<div class="btn-row no-print"><a class="btn btn-sm btn-primary" href="#/learn/inspect/' + c.id + '">Guided inspection</a></div>' +
        '<div class="card" id="cl-items">' + c.items.map(function (it, i) {
          var on = st.done.indexOf(i) !== -1, fl = flags.indexOf(i) !== -1;
          return '<div class="check-row' + (fl ? " has-defect" : "") + '"><label class="check-item' + (on ? " done" : "") + '"><input type="checkbox" data-i="' + i + '"' + (on ? " checked" : "") + "><span>" + esc(it) + "</span></label>" +
            '<div class="item-tools-row">' + (fl ? '<span class="badge sev-high"><span class="si" aria-hidden="true">⚑</span>Defect logged</span><button type="button" class="btn btn-sm no-print" data-share-flag="' + i + '">Share</button><button type="button" class="btn btn-sm btn-ghost no-print" data-unflag="' + i + '">Clear flag</button>' : '<button type="button" class="btn btn-sm no-print" data-flag="' + i + '">⚑ Log defect</button>') + "</div>" +
            photoToolsHtml(itemRef(c, i)) + "</div>";
        }).join("") + "</div>" +
        '<div class="field no-print"><label for="cl-notes">Notes / findings</label><textarea id="cl-notes" placeholder="Record defects, actions and responsible persons">' + esc(sget("clnotes|" + st.key, "")) + "</textarea></div>" +
        '<div class="btn-row">' + markBtn("checklists/" + c.id) +
        '<button type="button" class="btn btn-sm" data-export="' + c.id + '">Copy summary</button>' +
        '<button type="button" class="btn btn-sm" data-print>Print</button>' +
        '<button type="button" class="btn btn-sm btn-danger" data-reset="' + c.id + '">Reset</button></div>' +
        '<p class="small muted print-only">Inspected by: ____________ Date: ' + d + "</p>";
      return h;
    }
    var h2 = pageHead("HSE Checklists", "Tick items on site. Progress is saved on this device for " + siteName() + ".") +
      chipsHtml([["all", "All"], ["Daily", "Daily"], ["Weekly", "Weekly"], ["Monthly", "Monthly"], ["Audit", "Audit"], ["Review", "Review"], ["defects", "Defects"]], CF, "data-cf", "Checklist filter");
    var shownCl = 0;
    CL_FREQS.forEach(function (f) {
      var items = D.checklists.filter(function (c) { return c.freq === f && (CF === "all" || CF === f || (CF === "defects" && flagsFor(c).length)); });
      if (!items.length) { return; }
      shownCl += items.length;
      h2 += '<div class="section-title"><h2>' + esc(CL_GROUPS[f]) + "</h2></div>";
      h2 += '<div class="card list-card">' + items.map(function (c) {
        var s = checkState(c, d), p = Math.round(s.done.length / c.items.length * 100), nf = flagsFor(c).length;
        var b = p === 100 ? '<span class="badge success">✔ Done</span>' : p > 0 ? '<span class="badge warning">' + p + "%</span>" : '<span class="badge neutral">0%</span>';
        return '<a class="row-link" href="#/checklists/' + c.id + '"><span class="grow"><strong>' + esc(c.title) + '</strong><br><span class="small muted">' + c.items.length + " items" + (nf ? " &middot; " + nf + " defect" + (nf === 1 ? "" : "s") : "") + "</span></span>" + b + '<span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>";
    });
    if (!shownCl) { h2 += emptyState("clip", "No defects logged", "Every checklist item is clear for this period. Defects you log while inspecting show up here.", null); }
    h2 += '<div class="btn-row"><button type="button" class="btn" data-print>Print overview</button></div>';
    return h2;
  };

  function bindChecklist(id) {
    var c = D.checklists.filter(function (x) { return x.id === id; })[0];
    if (!c) { return; }
    $$("#cl-items input[data-i]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var i = Number(cb.getAttribute("data-i"));
        setChecked(c, i, cb.checked);
        if (cb.checked) { setFlag(c, i, false); buzz(); }
        render();
        var el = $("#cl-items input[data-i='" + i + "']"); if (el) { el.focus(); }
      });
    });
    $$("[data-flag]").forEach(function (b) { b.addEventListener("click", function () { flagDialog(c, Number(b.getAttribute("data-flag"))); }); });
    $$("[data-unflag]").forEach(function (b) { b.addEventListener("click", function () { setFlag(c, Number(b.getAttribute("data-unflag")), false); render(); toast("Flag cleared. The action stays in the register."); }); });
    $$("[data-share-flag]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-share-flag")), ref = itemRef(c, i);
        var a = getActions().filter(function (x) { return x.ref === ref; }).pop() || { title: c.items[i], src: c.title, status: "Open" };
        shareText("Defect - " + siteName(), actionText(a));
      });
    });
    var notes = $("#cl-notes");
    if (notes) { notes.addEventListener("input", function () { sset("clnotes|" + checkState(c, today()).key, notes.value); }); }
    $$("[data-export]").forEach(function (b) { b.addEventListener("click", function () { copyText(checklistSummary(c), "Summary copied"); }); });
    $$("[data-reset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var st = checkState(c, today()), prefix = siteId() + "|" + st.key + "#", all = sget("checks", {}), fl = sget("flags", {});
        var snap = { checks: all[st.key], flags: fl[st.key], notes: sget("clnotes|" + st.key, null) };
        photosByPrefix(prefix).catch(function () { return []; }).then(function (photos) {
          delete all[st.key]; sset("checks", all);
          delete fl[st.key]; sset("flags", fl);
          sdel("clnotes|" + st.key);
          return photoDeleteByPrefix(prefix).then(function () {
            render();
            showUndo("Checklist reset", function () {
              var a2 = sget("checks", {}), f2 = sget("flags", {});
              if (snap.checks) { a2[st.key] = snap.checks; sset("checks", a2); }
              if (snap.flags) { f2[st.key] = snap.flags; sset("flags", f2); }
              if (snap.notes != null) { sset("clnotes|" + st.key, snap.notes); }
              Promise.all((photos || []).map(photoPut)).then(function () { render(); toast("Checklist restored"); });
            });
          });
        });
      });
    });
  }

  function checklistSummary(c) {
    var d = today(), st = checkState(c, d), fl = flagsFor(c);
    var lines = ["HSE CHECKLIST: " + c.title + " (" + c.freq + ")", "Site: " + siteName(), "Date: " + d, "Complete: " + st.done.length + "/" + c.items.length + (fl.length ? "  Defects: " + fl.length : ""), ""];
    c.items.forEach(function (it, i) { lines.push((st.done.indexOf(i) !== -1 ? "[x] " : fl.indexOf(i) !== -1 ? "[!] " : "[ ] ") + it); });
    var n = sget("clnotes|" + st.key, "");
    if (n) { lines.push("", "Notes: " + n); }
    return lines.join("\n");
  }

  /* Permit-to-work */
  views.ptw = function (param) {
    if (param) {
      var p = D.ptw.filter(function (x) { return x.id === param; })[0];
      if (!p) return notFound();
      return '<p><a href="#/ptw">&larr; All permits</a></p>' + pageHead(p.title + " Permit", "Required controls, pre-work checks and stop-work triggers.") +
        '<div class="btn-row">' + markBtn("ptw/" + p.id) + '<button type="button" class="btn btn-sm" data-print>Print</button></div>' +
        '<div class="card"><h2>Required controls</h2><ul>' + p.controls.map(li).join("") + "</ul></div>" +
        '<div class="card"><h2>Pre-work verification</h2><ul>' + p.verify.map(li).join("") + "</ul></div>" +
        '<div class="callout danger"><strong>⛔ Stop work if</strong><ul style="margin:4px 0 0">' + p.stop.map(li).join("") + "</ul></div>" +
        '<div class="callout warn"><strong>Verify</strong>Follow your project PTW procedure and authority requirements; this is a field summary.</div>';
    }
    return pageHead("Permit-to-Work & High-Risk Activities", "Select an activity.") +
      '<div class="card list-card">' + D.ptw.map(function (p) {
        return '<a class="row-link" href="#/ptw/' + p.id + '"><span class="grow"><strong>' + esc(p.title) + '</strong></span><span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>";
  };
  function li(s) { return "<li>" + esc(s) + "</li>"; }

  /* Tools */
  var toolState = { L: 0, S: 0 };
  var LIKE = ["Rare", "Unlikely", "Possible", "Likely", "Almost certain"];
  var SEV = ["Negligible", "Minor", "Moderate", "Major", "Catastrophic"];
  function riskLevel(score) {
    if (score <= 4) return { n: "Low", cls: "lv-low", tone: "ok", ctl: "Acceptable. Manage by routine procedures and monitor." };
    if (score <= 9) return { n: "Medium", cls: "lv-med", tone: "warn", ctl: "Reduce as far as reasonably practicable. Supervisor control and task briefing required." };
    if (score <= 16) return { n: "High", cls: "lv-high", tone: "warn", ctl: "Senior management attention. Additional controls and a permit/method statement before work proceeds." };
    return { n: "Extreme", cls: "lv-ext", tone: "danger", ctl: "Unacceptable. Do not start or continue until the risk is reduced; escalate to senior management." };
  }

  views.tools = function (param) {
    var tabs = [["risk", "Risk matrix"], ["heat", "Heat advisory"], ["ladder", "Ladder & crane"]];
    var cur = param || "risk";
    var h = pageHead("Field Tools & Calculators", "Quick decision aids for site.") +
      '<div class="chips" role="tablist" aria-label="Tools">' + tabs.map(function (t) {
        return '<button type="button" role="tab" class="chip" aria-selected="' + (t[0] === cur) + '" data-tool="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + "</div>";
    if (cur === "heat") return h + toolHeat();
    if (cur === "ladder") return h + toolLadder();
    return h + toolRisk();
  };

  function toolRisk() {
    var L = toolState.L, S = toolState.S, res = "";
    if (L && S) {
      var sc = L * S, lv = riskLevel(sc);
      res = '<div class="result-box ' + lv.cls + '" style="color:#1b2430"><div class="small">Risk score (Likelihood ' + L + " x Severity " + S + ')</div><div class="result-big">' + sc + " &mdash; " + lv.n + '</div><p style="margin:8px 0 0">' + esc(lv.ctl) + "</p></div>";
    } else {
      res = '<div class="empty">Select a likelihood and a severity.</div>';
    }
    var grid = '<div class="matrix" role="group" aria-label="5 by 5 risk matrix"><div class="h"></div>';
    for (var s = 1; s <= 5; s++) grid += '<div class="h">S' + s + "</div>";
    for (var l = 5; l >= 1; l--) {
      grid += '<div class="h">L' + l + "</div>";
      for (var s2 = 1; s2 <= 5; s2++) {
        var v = l * s2, lvx = riskLevel(v), on = L === l && S === s2;
        grid += '<button type="button" class="' + lvx.cls + '" data-cell="' + l + "," + s2 + '" aria-pressed="' + on + '" aria-label="Likelihood ' + l + ", severity " + s2 + ", score " + v + ", " + lvx.n + '">' + v + "</button>";
      }
    }
    grid += "</div>";
    return '<div class="card"><h2>5x5 Risk Matrix (HIRA)</h2><div class="field-row"><div class="field"><label for="rl">Likelihood</label><select id="rl"><option value="0">Select&hellip;</option>' +
      LIKE.map(function (x, i) { return '<option value="' + (i + 1) + '"' + (L === i + 1 ? " selected" : "") + ">" + (i + 1) + " - " + x + "</option>"; }).join("") + '</select></div>' +
      '<div class="field"><label for="rs">Severity</label><select id="rs"><option value="0">Select&hellip;</option>' +
      SEV.map(function (x, i) { return '<option value="' + (i + 1) + '"' + (S === i + 1 ? " selected" : "") + ">" + (i + 1) + " - " + x + "</option>"; }).join("") + "</select></div></div>" +
      grid + '<div aria-live="polite">' + res + "</div>" +
      '<p class="small muted">Score bands: 1-4 Low, 5-9 Medium, 10-16 High, 17-25 Extreme. Use your company risk matrix if it differs.</p>' +
      '<div class="btn-row"><button type="button" class="btn btn-sm" id="risk-reset">Clear</button></div></div>';
  }

  /* Heat index (Rothfusz regression, NWS) in Celsius input */
  function heatIndexC(tc, rh) {
    var t = tc * 9 / 5 + 32;
    var hi = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
    if ((hi + t) / 2 >= 80) {
      hi = -42.379 + 2.04901523 * t + 10.14333127 * rh - 0.22475541 * t * rh - 0.00683783 * t * t - 0.05481717 * rh * rh +
        0.00122874 * t * t * rh + 0.00085282 * t * rh * rh - 0.00000199 * t * t * rh * rh;
      if (rh < 13 && t >= 80 && t <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
      else if (rh > 85 && t >= 80 && t <= 87) hi += ((rh - 85) / 10) * ((87 - t) / 5);
    }
    return (hi - 32) * 5 / 9;
  }
  function flagFor(hi) {
    if (hi < 27) return D.heatFlags[0];
    if (hi < 32) return D.heatFlags[1];
    if (hi < 41) return D.heatFlags[2];
    if (hi < 54) return D.heatFlags[3];
    return D.heatFlags[4];
  }
  function toolHeat() {
    var t = store.get("heat", { t: 38, rh: 50 });
    var hi = heatIndexC(t.t, t.rh), f = flagFor(hi);
    var water = hi < 27 ? "About 250 ml every 30 minutes" : hi < 32 ? "About 250 ml every 20-30 minutes" : hi < 41 ? "About 250 ml every 15-20 minutes" : "250 ml every 15 minutes; supervised breaks";
    var cycle = hi < 27 ? "Normal work" : hi < 32 ? "Normal with reminders" : hi < 41 ? "Work-rest cycles; schedule heavy work early" : hi < 54 ? "Essential work only with strict rest" : "Stop non-essential outdoor work";
    return '<div class="card"><h2>Heat Stress / Hydration Advisory</h2><div class="field-row"><div class="field"><label for="ht">Air temperature (&deg;C)</label><input id="ht" type="number" inputmode="decimal" min="10" max="60" step="0.5" value="' + t.t + '"></div>' +
      '<div class="field"><label for="hr">Relative humidity (%)</label><input id="hr" type="number" inputmode="decimal" min="1" max="100" step="1" value="' + t.rh + '"></div></div>' +
      '<div class="result-box" aria-live="polite"><div class="small">Estimated heat index</div><div class="result-big">' + hi.toFixed(1) + " &deg;C</div>" +
      '<p style="margin:8px 0 0"><span class="flag-dot" style="display:inline-block;vertical-align:middle;background:' + f.color + '" aria-hidden="true"></span> <strong>' + esc(f.name) + " flag</strong> &mdash; " + esc(f.action) + "</p>" +
      "<p class=\"small\" style=\"margin:8px 0 0\"><strong>Hydration:</strong> " + water + "<br><strong>Work pattern:</strong> " + cycle + "</p></div>" +
      '<div class="callout warn"><strong>Estimate only</strong>This uses a heat-index formula, not measured WBGT, and ignores direct sun, clothing and workload. Use a site WBGT meter and your HSE plan where available.</div>' +
      '<div class="callout danger"><strong>Midday break</strong>15 June - 15 September: no work in direct sun or open areas 12:30 PM - 3:00 PM.</div></div>';
  }

  function toolLadder() {
    var s = store.get("ladder", { h: 4 });
    var h = Number(s.h) || 0, base = h / 4, len = Math.sqrt(h * h + base * base);
    return '<div class="card"><h2>Ladder 4:1 Ratio</h2><div class="field"><label for="lh">Height to support point (m)</label><input id="lh" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(s.h) + '"></div>' +
      '<div class="result-box" aria-live="polite"><div class="small">Base distance from wall</div><div class="result-big">' + base.toFixed(2) + " m</div>" +
      '<p style="margin:8px 0 0">Minimum ladder length to reach: <strong>' + (len + 1).toFixed(1) + ' m</strong> (includes 1 m extension above the landing).</p></div>' +
      '<div class="callout"><strong>Rule</strong>' + esc(D.quickRefs.ladder) + "</div></div>" +
      '<div class="card"><h2>Crane Wind Speed Quick Reference</h2><div class="field"><label for="wk">Wind speed</label><div class="field-row"><input id="wk" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(store.get("wind", { v: 20 }).v) + '" aria-label="Wind speed value">' +
      '<select id="wu" aria-label="Wind speed unit"><option value="kmh"' + (store.get("wind", { u: "kmh" }).u === "kmh" ? " selected" : "") + '>km/h</option><option value="ms"' + (store.get("wind", { u: "kmh" }).u === "ms" ? " selected" : "") + ">m/s</option></select></div></div>" + windResult() +
      '<div class="callout warn"><strong>Always check the load chart</strong>' + esc(D.quickRefs.crane) + "</div></div>";
  }
  function windResult() {
    var w = store.get("wind", { v: 20, u: "kmh" }), ms = w.u === "ms" ? w.v : w.v / 3.6, kmh = ms * 3.6;
    var tone = ms < 7 ? ["success", "Within typical limits", "Proceed with normal controls and monitor the wind."] :
      ms < 9 ? ["warning", "Approaching typical limit", "Review the load chart, reduce sail area loads and brief the team."] :
        ["danger", "At or above typical limit", "Stop lifting unless the manufacturer's chart and the appointed person confirm it is safe."];
    return '<div class="result-box tone-' + tone[0] + '" aria-live="polite"><div class="result-big">' + ms.toFixed(1) + " m/s &middot; " + kmh.toFixed(0) + ' km/h</div><p style="margin:8px 0 0"><strong>' + tone[1] + ".</strong> " + tone[2] + "</p></div>";
  }

  /* Toolbox talks */
  views.tbt = function (param) {
    if (param) {
      var t = D.tbt.filter(function (x) { return x.id === param; })[0];
      if (!t) return notFound();
      var log = sget("tbtlog", []).filter(function (e) { return e.id === t.id; }).slice(-5).reverse();
      return '<p><a href="#/tbt">&larr; All talks</a></p>' + pageHead("Toolbox Talk: " + t.title, "About " + t.minutes + " minutes. Read the points, then ask the question.") +
        '<div class="btn-row">' + markBtn("tbt/" + t.id) + '<button type="button" class="btn btn-sm" data-print>Print</button></div>' +
        '<div class="card"><h2>Talking points</h2><ol>' + t.points.map(li).join("") + "</ol></div>" +
        '<div class="callout"><strong>Ask the crew</strong>' + esc(t.ask) + "</div>" + tbtLangHtml(t) +
        '<div class="card no-print"><h2>Attendance log</h2><form id="tbt-form"><div class="field-row"><div class="field"><label for="tb-date">Date</label><input id="tb-date" type="date" value="' + today() + '"></div>' +
        '<div class="field"><label for="tb-n">Attendees</label><input id="tb-n" type="number" inputmode="numeric" min="0" value="10"></div></div>' +
        '<div class="field"><label for="tb-by">Delivered by</label><input id="tb-by" type="text" autocomplete="name"></div>' +
        '<div class="field"><label for="tb-note">Notes / questions raised</label><textarea id="tb-note"></textarea></div>' +
        signHtml("tbt") + '<button type="submit" class="btn btn-primary">Save attendance</button></form>' +
        '<div class="section-title"><h3>Recent records</h3></div>' + (log.length ? log.map(function (e) {
          return '<div class="log-entry"><header><strong>' + esc(e.date) + "</strong><span>" + esc(e.n) + " attendees</span></header><div class=\"small\">By " + esc(e.by || "n/a") + (e.note ? " &middot; " + esc(e.note) : "") + "</div>" + signedHtml(e.sigs) + "</div>";
        }).join("") : '<div class="empty">No records saved for this talk yet.</div>') + "</div>";
    }
    var mon = today().slice(0, 7), doneIds = {};
    sget("tbtlog", []).forEach(function (e) { if (String(e.date).slice(0, 7) === mon) { doneIds[e.id] = (doneIds[e.id] || 0) + 1; } });
    var list = D.tbt.filter(function (t) { return TF === "all" || (TF === "done" ? doneIds[t.id] : !doneIds[t.id]); });
    return pageHead("Toolbox Talks", "Ready 5-minute talks with attendance notes saved on this device.") +
      chipsHtml([["all", "All"], ["todo", "Not given this month"], ["done", "Given this month"]], TF, "data-tbtf", "Toolbox talk filter") +
      (list.length ? '<div class="card list-card">' + list.map(function (t) {
        return '<a class="row-link" href="#/tbt/' + t.id + '"><span class="grow"><strong>' + esc(t.title) + '</strong><br><span class="small muted">' + t.minutes + ' min &middot; ' + t.points.length + ' points</span></span>' + (doneIds[t.id] ? '<span class="badge success">✔ Given ' + doneIds[t.id] + "x</span>" : "") + '<span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>" : emptyState("clip", "Nothing here", TF === "done" ? "No toolbox talk has been recorded this month yet." : "Every talk has been given this month.", null));
  };

  /* Incidents */
  views.incident = function () {
    var near = sget("nearmiss", []).slice().reverse();
    var five = sget("fivewhy", { problem: "", w: ["", "", "", "", ""], root: "" });
    return pageHead("Incident Reporting & Investigation", "Respond, preserve, notify, investigate.") +
      '<div class="callout danger"><strong>Emergency?</strong>Call 998 (ambulance), 997 (fire/rescue) or 999 (police) first. <a href="tel:998">Call 998</a> &middot; <a href="tel:997">Call 997</a> &middot; <a href="tel:999">Call 999</a></div>' +
      '<div class="card"><h2>1. Immediate response</h2><ol class="steps">' + D.incident.immediate.map(function (s, i) {
        return '<li><span class="step-n" aria-hidden="true">' + (i + 1) + "</span><span>" + esc(s) + "</span></li>";
      }).join("") + "</ol></div>" +
      '<div class="card"><h2>2. Reporting & notification</h2><div class="table-wrap"><table><thead><tr><th>Who</th><th>When / how</th></tr></thead><tbody>' + D.incident.reporting.map(function (r) {
        return "<tr><td><strong>" + esc(r.who) + "</strong></td><td>" + esc(r.when) + '<br><span class="small muted">' + esc(r.note) + "</span></td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<div class="callout warn"><strong>Timelines vary</strong>Official sources cite 24 or 48 hours for notifying MOHRE of a workplace injury or death. Use the shortest applicable period as your target and confirm with MOHRE and your authority.</div></div>' +
      '<div class="card no-print"><h2>3. Near-miss log</h2><form id="nm-form"><div class="field-row"><div class="field"><label for="nm-date">Date</label><input id="nm-date" type="date" value="' + today() + '"></div>' +
      '<div class="field"><label for="nm-loc">Location</label><input id="nm-loc" type="text"></div></div>' +
      '<div class="field"><label for="nm-desc">What happened?</label><textarea id="nm-desc" required></textarea></div>' +
      '<div class="field"><label for="nm-act">Immediate action / follow-up</label><textarea id="nm-act"></textarea></div>' +
      '<button type="submit" class="btn btn-primary">Save near-miss</button></form>' +
      '<div class="section-title"><h3>Logged (' + near.length + ')</h3>' + (near.length ? '<button type="button" class="btn btn-sm" id="nm-copy">Copy log</button>' : "") + "</div>" +
      (near.length ? near.map(function (e, i) {
        return '<div class="log-entry"><header><strong>' + esc(e.date) + " &middot; " + esc(e.loc || "No location") + '</strong><button type="button" class="btn btn-sm btn-ghost" data-nm-del="' + (near.length - 1 - i) + '" aria-label="Delete this near-miss">Delete</button></header><div>' + esc(e.desc) + "</div>" + (e.act ? '<div class="small muted">Action: ' + esc(e.act) + "</div>" : "") + "</div>";
      }).join("") : emptyState("warn", "No near misses logged", "Reporting near misses early is how serious incidents are prevented.", ["Log first near miss", "focus:#nm-desc"])) + "</div>" +
      '<div class="card"><h2>4. 5-Whys root cause</h2><form id="fw-form"><div class="field"><label for="fw-p">Problem statement</label><textarea id="fw-p">' + esc(five.problem) + "</textarea></div>" +
      D.incident.whys.map(function (q, i) {
        return '<div class="field"><label for="fw-' + i + '">Why ' + (i + 1) + ". " + esc(q) + '</label><input id="fw-' + i + '" type="text" value="' + esc(five.w[i]) + '"></div>';
      }).join("") +
      '<div class="field"><label for="fw-r">Root cause and corrective actions</label><textarea id="fw-r">' + esc(five.root) + '</textarea></div>' +
      '<div class="btn-row no-print"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn" id="fw-copy">Copy</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn btn-danger" id="fw-clear">Clear</button></div></form></div>';
  };

  /* PPE */
  views.ppe = function () {
    function card(p) { return '<div class="card ppe-card"><h3>' + esc(p.name) + '</h3><span class="badge info">' + esc(p.std) + '</span><p class="small" style="margin:4px 0 0">' + esc(p.note) + "</p></div>"; }
    return pageHead("PPE & Signage Quick Reference", "Mandatory and task-specific protection, plus site colour codes.") +
      '<div class="section-title"><h2>Mandatory on site</h2></div><div class="grid">' + D.ppe.mandatory.map(card).join("") + "</div>" +
      '<div class="section-title"><h2>Task-specific</h2></div><div class="grid">' + D.ppe.task.map(card).join("") + "</div>" +
      '<div class="callout"><strong>Note</strong>' + esc(D.ppe.note) + "</div>" +
      '<div class="section-title"><h2>Safety colour codes</h2></div><div class="grid">' + D.ppe.colors.map(function (c) {
        return '<div class="card" style="display:flex;gap:12px;align-items:flex-start"><span class="swatch" style="background:' + c.hex + '" aria-hidden="true"></span><div><h3 style="margin-bottom:4px">' + esc(c.name) + '</h3><p class="small" style="margin:0">' + esc(c.meaning) + '</p><p class="small muted" style="margin:4px 0 0">Typical shape: ' + esc(c.shape) + "</p></div></div>";
      }).join("") + "</div>";
  };

  /* More / Saved / Settings / Search */
  views.more = function () {
    var bottom = BOTTOM[ROLE()];
    return pageHead("More", "Additional guides and settings.") + '<div class="card list-card">' + NAV.filter(function (n) { return n.id !== "more" && n.id !== "home" && bottom.indexOf(n.id) === -1; }).map(function (n) {
      return '<a class="row-link" href="#/' + n.id + '"><span aria-hidden="true">' + n.icon + '</span><span class="grow"><strong>' + esc(n.label) + '</strong></span><span class="chev" aria-hidden="true">›</span></a>';
    }).join("") + "</div>";
  };
  views.saved = function () {
    var m = getMarks();
    return pageHead("Saved Items", "Your bookmarked guides.") + (m.length ? '<div class="card list-card">' + m.map(function (k) {
      return '<a class="row-link" href="#/' + esc(k) + '"><span class="grow">' + esc(titleForKey(k)) + '</span><span class="chev" aria-hidden="true">›</span></a>';
    }).join("") + "</div>" : '<div class="empty">Nothing saved yet. Use "Save" on any guide.</div>');
  };
  views.settings = function () {
    var t = getTheme(), role = ROLE();
    return pageHead("Settings", "Role, site, appearance and data on this device.") +
      '<div class="card"><h2>Your role</h2><p class="small">New officers see a learning path and guided inspections. Senior officers see KPIs, registers and management documents. Everything stays available either way under More.</p><div class="chips" role="group" aria-label="Role">' +
      [["new", "New officer"], ["senior", "Senior officer"]].map(function (x) { return '<button type="button" class="chip" aria-pressed="' + (role === x[0]) + '" data-role-set="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="card"><h2>Site</h2><p class="small">Current site: <strong>' + esc(siteName()) + '</strong>. Checklists, logs and registers are kept separately for each site.</p><div class="btn-row"><button type="button" class="btn" data-site-switch>Switch site</button><a class="btn" href="#/manage/sites">Manage sites</a></div></div>' +
      '<div class="card"><h2>View density</h2><p class="small">Comfortable keeps generous tap targets for field use. Compact fits more of a register or KPI table on screen.</p><div class="chips" role="group" aria-label="View density">' +
      [["comfortable", "Comfortable"], ["compact", "Compact"]].map(function (x) { return '<button type="button" class="chip" aria-pressed="' + (getDensity() === x[0]) + '" data-density-set="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="card"><h2>Theme</h2><p class="small">Sunlight mode is a high-contrast theme for direct outdoor glare, with bigger touch targets.</p><div class="chips" role="group" aria-label="Theme">' + THEMES.map(function (x) {
        return '<button type="button" class="chip" aria-pressed="' + (x === t) + '" data-theme-set="' + x + '">' + x.charAt(0).toUpperCase() + x.slice(1) + "</button>";
      }).join("") + "</div></div>" +
      '<div class="card"><h2>Midday break banner</h2><p class="small">From 15 June to 15 September the Home page shows the 12:30 to 3:00 PM GST status automatically. Turn on the preview to see how it looks out of season.</p><div class="chips" role="group" aria-label="Midday banner preview"><button type="button" class="chip" aria-pressed="' + store.get("middayPreview", false) + '" data-midday-preview>Preview banner: ' + (store.get("middayPreview", false) ? "On" : "Off") + "</button></div></div>" +
      '<div class="card"><h2>Device storage</h2><p class="small" id="storage-meter" aria-live="polite">Checking storage&hellip;</p><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Storage used" id="storage-prog"><div id="storage-bar" style="width:1%"></div></div><p class="small muted">Photos are compressed to 1200 px before saving. Delete photos you no longer need to free space.</p></div>' +
      '<div class="card"><h2>Install</h2><p class="small">Install the app for the best offline experience.</p><div class="btn-row"><button type="button" class="btn" id="install-open">Install / Add to Home Screen</button></div></div>' +
      '<div class="card"><h2>Your data</h2><p class="small">Checklists, logs, registers, photos and bookmarks are stored only on this device and are not uploaded. Back up from the Manage area; photos are not included in the JSON backup.</p><div class="btn-row"><a class="btn" href="#/manage/export">Export and backup</a><button type="button" class="btn" id="tip-reset">Show welcome tip again</button><button type="button" class="btn btn-danger" id="wipe">Erase all saved data</button></div></div>' +
      '<div class="card"><h2>About</h2><p class="small">Version ' + esc(D.meta.version) + " &middot; content reviewed " + esc(D.meta.reviewed) + ".</p><p class=\"small muted\">" + esc(D.meta.disclaimer) + "</p></div>";
  };

  views.search = function (q) {
    q = decodeURIComponent(q || "").trim();
    var r = searchResults(q);
    return pageHead("Search", q ? r.res.length + ' result' + (r.res.length === 1 ? "" : "s") + ' for "' + q + '"' : "Type a search on the Home page.") +
      '<form id="search-form" role="search" class="field"><label for="sq" class="visually-hidden">Search</label><input id="sq" type="search" value="' + esc(q) + '" placeholder="Search guides&hellip;"></form>' +
      (r.res.length ? '<div class="card list-card">' + r.res.slice(0, 40).map(function (x) { return resultRow(x.it, r.terms); }).join("") + "</div>" : (q ? '<div class="empty">No matches. Try a shorter or different word.</div>' : ""));
  };

  function notFound() {
    return pageHead("Not found", "That page does not exist.") + '<div class="btn-row"><a class="btn btn-primary" href="#/home">Go to Home</a></div>';
  }

  /* ---------- Router ---------- */
  var current = { route: "home", param: "" };
  function parseHash() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/");
    var route = parts[0] || "home";
    var param = parts.slice(1).join("/");
    return { route: route, param: param };
  }
  function render() {
    var p = parseHash();
    current = p;
    var fn = views[p.route];
    var html;
    if (!fn) { html = notFound(); p.route = "home"; } else {
      try { html = fn(p.param); } catch (e) { html = '<div class="callout danger"><strong>Something went wrong</strong>Please reload the page.</div>'; if (window.console) console.error(e); }
    }
    var y = window.scrollY;
    view.innerHTML = html;
    $("#topbar-title").textContent = TITLES[p.route] || "Guide";
    document.title = (TITLES[p.route] || "Guide") + " | Dubai Safety Officer Guide";
    renderNav(p.route);
    $("#footer-disclaimer").textContent = D.meta.disclaimer;
    bind(p);
    hydratePhotos();
    renderPills(); setTopbarH(); initChips();
    return y;
  }
  var lastHash = null;
  function onRoute() {
    var h = location.hash, prev = lastHash;
    var sameRoute = prev !== null && prev.split("/")[1] === h.split("/")[1] && prev.split("/")[2] === h.split("/")[2];
    var tabChange = prev !== null && prev.split("/")[1] !== h.split("/")[1];
    lastHash = h;
    function go() {
      var y = window.scrollY;
      render();
      if (sameRoute) { window.scrollTo(0, y); } else { window.scrollTo(0, 0); var m = $("#main"); if (m && prev !== null) { m.focus({ preventScroll: true }); } }
    }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (tabChange && document.startViewTransition && !reduce) {
      try {
        var vt = document.startViewTransition(go);
        ["ready", "finished", "updateCallbackDone"].forEach(function (k) { if (vt && vt[k] && vt[k].catch) { vt[k].catch(function () {}); } });
      } catch (e) { go(); }
    } else { go(); }
  }

  /* ---------- Event binding per view ---------- */
  function bind(p) {
    $$("[data-mark]").forEach(function (b) {
      b.addEventListener("click", function () { toggleMark(b.getAttribute("data-mark")); render(); });
    });
    $$("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });
    $$("[data-role-set]").forEach(function (b) {
      b.addEventListener("click", function () { store.set("role", b.getAttribute("data-role-set")); render(); toast(ROLE() === "senior" ? "Senior officer mode" : "New officer mode"); });
    });
    $$("[data-site-switch]").forEach(function (b) { b.addEventListener("click", openSiteSwitcher); });
    bindSiteGo(view);
    bindSigns();
    $$("[data-cf]").forEach(function (b) { b.addEventListener("click", function () { CF = b.getAttribute("data-cf"); render(); }); });
    $$("[data-tbtf]").forEach(function (b) { b.addEventListener("click", function () { TF = b.getAttribute("data-tbtf"); render(); }); });
    $$("[data-cta]").forEach(function (b) { b.addEventListener("click", function () { runCta(b.getAttribute("data-cta")); }); });
    $$("[data-density-set]").forEach(function (b) { b.addEventListener("click", function () { setDensity(b.getAttribute("data-density-set")); render(); toast("Density: " + getDensity()); }); });
    $$("[data-tbt-lang]").forEach(function (b) {
      b.addEventListener("click", function () { var v = b.getAttribute("data-tbt-lang"); tbtLang = tbtLang === v ? "" : v; render(); });
    });
    if (EXT.binders[p.route]) { EXT.binders[p.route](p); }

    if (p.route === "home") {
      var hs = $("#home-search");
      var qi = $("#q");
      if (hs) { hs.addEventListener("submit", function (e) { e.preventDefault(); openSearch(qi.value.trim()); qi.value = ""; }); }
      if (qi) {
        qi.addEventListener("click", function () { openSearch(qi.value.trim()); qi.value = ""; });
        qi.addEventListener("input", function () { var v = qi.value; qi.value = ""; openSearch(v); });
      }
      var ok = $("#onboard-ok");
      if (ok) ok.addEventListener("click", function () { store.set("onboarded", true); render(); });
    }
    if (p.route === "search") {
      var sf = $("#search-form");
      if (sf) sf.addEventListener("submit", function (e) { e.preventDefault(); var q = $("#sq").value.trim(); location.hash = "#/search/" + encodeURIComponent(q); });
    }
    if (p.route === "checklists" && p.param) { bindChecklist(p.param); }
    if (p.route === "tools") {
      $$("[data-tool]").forEach(function (b) { b.addEventListener("click", function () { location.hash = "#/tools/" + b.getAttribute("data-tool"); }); });
      $$("[data-cell]").forEach(function (b) {
        b.addEventListener("click", function () { var a = b.getAttribute("data-cell").split(","); toolState.L = +a[0]; toolState.S = +a[1]; render(); });
      });
      var rl = $("#rl"), rs = $("#rs");
      if (rl) rl.addEventListener("change", function () { toolState.L = +rl.value; render(); });
      if (rs) rs.addEventListener("change", function () { toolState.S = +rs.value; render(); });
      var rr = $("#risk-reset"); if (rr) rr.addEventListener("click", function () { toolState.L = 0; toolState.S = 0; render(); });
      var ht = $("#ht"), hr = $("#hr");
      if (ht && hr) {
        var upd = function () {
          var t = parseFloat(ht.value), rh = parseFloat(hr.value);
          if (isNaN(t) || isNaN(rh) || rh < 1 || rh > 100 || t < 10 || t > 60) return;
          store.set("heat", { t: t, rh: rh });
          var box = ht.closest(".card").querySelectorAll(".result-box")[0];
          var keep = [ht.value, hr.value];
          var af = document.activeElement && document.activeElement.id;
          var pos = document.activeElement && document.activeElement.selectionStart;
          render();
          var el = af && $("#" + af); if (el) { el.focus(); try { if (typeof pos === "number") el.setSelectionRange(pos, pos); } catch (e) {} }
          void box; void keep;
        };
        ht.addEventListener("change", upd); hr.addEventListener("change", upd);
        ht.addEventListener("keyup", function (e) { if (e.key === "Enter") upd(); });
        hr.addEventListener("keyup", function (e) { if (e.key === "Enter") upd(); });
      }
      var lh = $("#lh");
      if (lh) lh.addEventListener("change", function () { store.set("ladder", { h: Math.max(0, parseFloat(lh.value) || 0) }); render(); });
      var wk = $("#wk"), wu = $("#wu");
      if (wk && wu) {
        var uw = function () { store.set("wind", { v: Math.max(0, parseFloat(wk.value) || 0), u: wu.value }); render(); };
        wk.addEventListener("change", uw); wu.addEventListener("change", uw);
      }
    }
    if (p.route === "tbt" && p.param) {
      var tf = $("#tbt-form");
      if (tf) tf.addEventListener("submit", function (e) {
        e.preventDefault();
        var n = parseInt($("#tb-n").value, 10);
        if (isNaN(n) || n < 0) { toast("Enter a valid attendee count", true); return; }
        var log = sget("tbtlog", []);
        log.push({ id: p.param, date: $("#tb-date").value || today(), n: n, by: $("#tb-by").value.trim(), note: $("#tb-note").value.trim(), sigs: signTake("tbt") });
        if (sset("tbtlog", log)) { toast("Attendance saved"); render(); }
      });
    }
    if (p.route === "incident") {
      var nf = $("#nm-form");
      if (nf) nf.addEventListener("submit", function (e) {
        e.preventDefault();
        var desc = $("#nm-desc").value.trim();
        if (!desc) { toast("Describe what happened", true); return; }
        var list = sget("nearmiss", []);
        list.push({ date: $("#nm-date").value || today(), loc: $("#nm-loc").value.trim(), desc: desc, act: $("#nm-act").value.trim(), at: nowStamp() });
        if (sset("nearmiss", list)) { toast("Near-miss saved"); render(); }
      });
      $$("[data-nm-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.getAttribute("data-nm-del"), l = sget("nearmiss", []), item = l.splice(i, 1)[0];
          sset("nearmiss", l); render();
          showUndo("Near miss deleted", function () { var l2 = sget("nearmiss", []); l2.splice(Math.min(i, l2.length), 0, item); sset("nearmiss", l2); render(); toast("Near miss restored"); });
        });
      });
      var nc = $("#nm-copy");
      if (nc) nc.addEventListener("click", function () {
        var t = sget("nearmiss", []).map(function (e) { return e.date + " | " + (e.loc || "-") + " | " + e.desc + (e.act ? " | Action: " + e.act : ""); }).join("\n");
        copyText(t, "Near-miss log copied");
      });
      var ff = $("#fw-form");
      var readFw = function () {
        return { problem: $("#fw-p").value, w: [0, 1, 2, 3, 4].map(function (i) { return $("#fw-" + i).value; }), root: $("#fw-r").value };
      };
      if (ff) {
        ff.addEventListener("submit", function (e) { e.preventDefault(); if (sset("fivewhy", readFw())) toast("5-Whys saved"); });
        ff.addEventListener("input", function () { sset("fivewhy", readFw()); });
        $("#fw-copy").addEventListener("click", function () {
          var f = readFw();
          copyText("5-WHYS ROOT CAUSE\nProblem: " + f.problem + "\n" + f.w.map(function (x, i) { return "Why " + (i + 1) + ": " + x; }).join("\n") + "\nRoot cause / actions: " + f.root, "5-Whys copied");
        });
        $("#fw-clear").addEventListener("click", function () { sdel("fivewhy"); render(); toast("Cleared"); });
      }
    }
    if (p.route === "settings") {
      var mp = $("[data-midday-preview]");
      if (mp) { mp.addEventListener("click", function () { store.set("middayPreview", !store.get("middayPreview", false)); render(); }); }
      var sm = $("#storage-meter");
      if (sm) {
        if (navigator.storage && navigator.storage.estimate) {
          navigator.storage.estimate().then(function (e) {
            var used = e.usage || 0, quota = e.quota || 0, pct = quota ? Math.min(100, Math.round(used * 100 / quota)) : 0;
            return photoCount().catch(function () { return 0; }).then(function (n) {
              if (!document.body.contains(sm)) { return; }
              sm.innerHTML = "<strong>" + (used / 1048576).toFixed(1) + " MB</strong> used of about " + Math.round(quota / 1048576).toLocaleString("en-US") + " MB available (" + pct + "%). " + n + " evidence photo" + (n === 1 ? "" : "s") + " saved.";
              $("#storage-bar").style.width = Math.max(pct, 1) + "%"; $("#storage-prog").setAttribute("aria-valuenow", pct);
            });
          }).catch(function () { sm.textContent = "Storage estimate is not available on this device."; });
        } else { sm.textContent = "Storage estimate is not available in this browser."; }
      }
      $$("[data-theme-set]").forEach(function (b) {
        b.addEventListener("click", function () {
          var t = b.getAttribute("data-theme-set");
          setTheme(t);
          applyTheme(t); render();
        });
      });
      var io = $("#install-open"); if (io) io.addEventListener("click", showInstall);
      var tr = $("#tip-reset"); if (tr) tr.addEventListener("click", function () { store.set("onboarded", false); toast("Welcome tip will show on Home"); });
      var wp = $("#wipe");
      if (wp) wp.addEventListener("click", function () {
        openModal('<h2>Erase all saved data?</h2><p>This removes checklists, notes, logs, registers, photos, bookmarks and settings from this device.</p><div class="btn-row"><button type="button" class="btn btn-danger" id="do-wipe">Erase everything</button><button type="button" class="btn" data-close>Cancel</button></div>', function () {
          $("#do-wipe").addEventListener("click", function () {
            try { Object.keys(localStorage).filter(function (k) { return k.indexOf("hse.") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
            photoClearAll().then(function () { closeModal(); applyTheme("system"); render(); toast("All data erased"); });
          });
        });
      });
    }
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? okMsg : "Copy not available. Use Print instead.", !ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }

  /* ---------- Online / offline ---------- */
  function updateOnline() { $("#offline-banner").hidden = navigator.onLine; }
  window.addEventListener("online", updateOnline);
  window.addEventListener("offline", updateOnline);

  /* ---------- Install prompt ---------- */
  var deferredPrompt = null;
  function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!store.get("installDismissed", false) && !isStandalone()) $("#install-banner").hidden = false;
  });
  window.addEventListener("appinstalled", function () { $("#install-banner").hidden = true; deferredPrompt = null; toast("App installed"); });
  function showInstall() {
    if (isStandalone()) { toast("Already installed"); return; }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; $("#install-banner").hidden = true; });
      return;
    }
    if (isIOS()) {
      openModal('<h2>Add to Home Screen</h2><ol><li>Tap the <strong>Share</strong> button in Safari.</li><li>Scroll and tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>.</li></ol><p class="small muted">The guide will then open full screen and work offline.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-close>Got it</button></div>');
    } else {
      openModal('<h2>Install this app</h2><p>Use your browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>. If the option is missing, open this page in Chrome, Edge or Safari.</p><div class="btn-row"><button type="button" class="btn btn-primary" data-close>Got it</button></div>');
    }
  }
  $("#install-btn").addEventListener("click", showInstall);
  $("#install-dismiss").addEventListener("click", function () { store.set("installDismissed", true); $("#install-banner").hidden = true; });
  if (isIOS() && !isStandalone() && !store.get("iosHint", false)) {
    setTimeout(function () {
      var b = $("#install-banner");
      $(".install-text span", b).textContent = "On iPhone/iPad: tap Share, then Add to Home Screen.";
      $("#install-btn").textContent = "How";
      b.hidden = false;
      store.set("iosHint", true);
    }, 4000);
  }

  /* ---------- Service worker + update notice ---------- */
  if ("serviceWorker" in navigator) {
    var refreshing = false;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(function (reg) {
        function showUpdate(worker) {
          $("#update-banner").hidden = false;
          $("#update-btn").onclick = function () { worker.postMessage({ type: "SKIP_WAITING" }); };
        }
        if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", function () {
            if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdate(nw);
          });
        });
        setInterval(function () { reg.update().catch(function () {}); }, 60 * 60 * 1000);
      }).catch(function () { /* registration failure is non-fatal */ });
    });
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (refreshing) return; refreshing = true; window.location.reload();
    });
  }

  /* ---------- Init ---------- */
  $("#theme-btn").addEventListener("click", cycleTheme);
  $("#side-theme").addEventListener("click", cycleTheme);
  applyTheme(getTheme());
  applyDensity(getDensity());
  updateOnline();
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-photo-pick],[data-photo-view]") : null;
    if (!t) { return; }
    if (t.hasAttribute("data-photo-pick")) { pickPhoto(t.getAttribute("data-photo-pick")); } else { viewPhoto(t.getAttribute("data-photo-view")); }
  });
  var api = {
    $: $, $$: $$, esc: esc, today: today, toast: toast, pageHead: pageHead, li: li, store: store,
    sget: sget, sset: sset, sdel: sdel, sgetFor: sgetFor, siteId: siteId, siteName: siteName, getSites: getSites, setSite: setSite, skey: skey,
    copyText: copyText, download: download, markBtn: markBtn, notFound: notFound, render: render, views: views, titles: TITLES,
    openModal: openModal, closeModal: closeModal, addDays: addDays,
    readiness: readiness, checkState: checkState, setChecked: setChecked, setFlag: setFlag, flagDialog: flagDialog, guideHtml: guideHtml, itemRef: itemRef,
    showUndo: showUndo, sevTag: sevTag, sevClass: sevClass, ringSvg: ringSvg, chipsHtml: chipsHtml, emptyState: emptyState, quickDefect: quickDefect, quickNearMiss: quickNearMiss, openSearch: openSearch,
    buzz: buzz, shareText: shareText, actionText: actionText, signHtml: signHtml, signTake: signTake, signedHtml: signedHtml, bentoHtml: bentoHtml, homeCounts: homeCounts, openSheet: openSheet,
    photoToolsHtml: photoToolsHtml, photoClearSite: photoClearSite, photoClearAll: photoClearAll,
    getActions: getActions, saveActions: saveActions, addAction: addAction, role: ROLE,
    bind: function (route, fn) { EXT.binders[route] = fn; },
    addIndex: function (arr) { EXT.index = EXT.index.concat(arr); },
    setHomeExtra: function (fn) { EXT.homeExtra = fn; }
  };
  if (typeof window.HSE_EXT === "function") {
    try { window.HSE_EXT(api); } catch (err) { if (window.console) { console.error("Extension failed", err); } }
  }
  $("#pill-site").addEventListener("click", openSiteSwitcher);
  $("#pill-role").addEventListener("click", openRoleSheet);
  $("#fab").addEventListener("click", openQuickLog);
  window.addEventListener("resize", setTopbarH);
  setInterval(function () {
    var b = $("#midday-banner");
    if (b && current.route === "home") { var t = document.createElement("div"); t.innerHTML = middayBanner(); if (t.firstChild) { b.replaceWith(t.firstChild); } else { b.remove(); } }
  }, 60000);
  window.addEventListener("hashchange", onRoute);
  if (!location.hash) { history.replaceState(null, "", location.pathname + location.search + "#/home"); }
  onRoute();
})();
