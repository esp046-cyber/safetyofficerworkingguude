/* Manage area for senior officers: KPIs, sites, contractors, documents, actions, investigation tools,
   management templates, site induction pack, export and backup.
   Loaded before app.js; called by extras.js as window.HSE_MANAGE(A, U). */
window.HSE_MANAGE = function (A, U) {
  "use strict";

  var X = window.HSE_X, D = window.HSE_DATA;
  var $ = A.$, $$ = A.$$, esc = A.esc, today = A.today, toast = A.toast, pageHead = A.pageHead;
  var sget = A.sget, sset = A.sset, sdel = A.sdel, sgetFor = A.sgetFor;
  var KS = { month: "" }, DS = { status: "all", cat: "all", q: "" }, AS = { f: "open" }, IL = "en";

  /* ---------- small helpers ---------- */
  function on(sel, ev, fn) { var e = $(sel); if (e) { e.addEventListener(ev, fn); } return e; }
  function val(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function confirmDlg(title, msg, label, fn) {
    A.openModal("<h2>" + esc(title) + "</h2><p>" + esc(msg) + '</p><div class="btn-row"><button type="button" class="btn btn-danger" id="cf-ok">' + esc(label) + '</button><button type="button" class="btn" data-close>Cancel</button></div>', function () {
      $("#cf-ok").addEventListener("click", function () { A.closeModal(); fn(); });
    });
  }
  function nameOf(s) { return String(s).replace(/[^A-Za-z0-9._-]+/g, "_"); }
  function sevBadge(s) { return A.sevTag(s); }
  function sites() { return A.getSites(); }
  function saveSites(list) { return A.store.set("sites", list); }

  function hubSpark() {
    var all = sget("kpi", {}), base = A.sget("kpibase", 1000000), m6 = U.monthsBack(6).reverse();
    if (!m6.some(function (mm) { return all[mm]; })) { return ""; }
    var a = series(m6, all, base, "ltifr", "LTIFR", "lti"), b = series(m6, all, base, "trir", "TRIR", "tri");
    return '<div class="card"><div class="section-title" style="margin:0 0 8px"><h2>KPI trend</h2><a class="btn btn-sm" href="#/manage/kpi">Open KPIs</a></div><div class="grid">' + sparkSvg("LTIFR", a.labels, a.vals, a.tips) + sparkSvg("TRIR", b.labels, b.vals, b.tips) + "</div></div>";
  }

  /* ---------- Hub ---------- */
  function hub() {
    var id = A.siteId(), s = U.siteStats(id), nContr = sget("contractors", []).length;
    return pageHead("Manage", "Registers, KPIs and management documents for " + A.siteName() + ".") +
      A.bentoHtml() + hubSpark() +
      '<div class="grid">' +
      U.hub("manage/kpi", "KPI calculators", "LTIFR, TRIR, severity rate, near-miss ratio and 6-month trends") +
      U.hub("manage/actions", "Action register", "Defects and findings with owners and due dates", s.overdue ? { text: s.overdue + " overdue", tone: "danger" } : s.open ? { text: s.open + " open", tone: "info" } : null) +
      U.hub("manage/docs", "Document and expiry tracker", "Certificates, medicals, permits, with calendar reminders", s.exp ? { text: s.exp + " expired", tone: "danger" } : s.soon ? { text: s.soon + " due soon", tone: "warning" } : null) +
      U.hub("manage/contractors", "Contractor scorecards", "Score five criteria and keep a review history", nContr ? { text: String(nContr), tone: "neutral" } : null) +
      U.hub("manage/sites", "Sites", "Add sites and compare them side by side", sites().length > 1 ? { text: sites().length + " sites", tone: "neutral" } : null) +
      U.hub("manage/investigation", "Investigation tools", "Fishbone, fault tree, cost estimate and report") +
      U.hub("manage/templates", "Management documents", "HSE plan, emergency response plan, monthly and investigation reports") +
      U.hub("checklists", "Audit and review checklists", "Audit readiness, method statement review, lift plan review") +
      U.hub("manage/induction", "Site induction pack", "Rules in English, Arabic, Hindi and Urdu, plus a sign-in sheet") +
      U.hub("manage/export", "Export and backup", "CSV, print-to-PDF summary, JSON backup and restore") +
      "</div>";
  }

  /* ---------- KPI ---------- */
  function kpiMonth() { return KS.month || U.thisMonth(); }
  function kpiRead() {
    function n(k) { var v = $("#k-" + k).value.trim(); return v === "" ? (k === "hrs" ? NaN : 0) : parseFloat(v); }
    return { hrs: n("hrs"), lti: n("lti"), tri: n("tri"), lost: n("lost"), fat: n("fat"), fac: n("fac") };
  }
  function kpiClean(d) {
    var o = {}, k;
    for (k in d) { o[k] = isFinite(d[k]) && d[k] >= 0 ? d[k] : 0; }
    return o;
  }
  function kpiPreview(d, base, m) {
    var c = kpiClean(d), r = U.rates(c, base), nm = U.nearMissCount(A.siteId(), m);
    if (!r) { return '<div class="empty">Enter man-hours worked (more than 0) to see the rates.</div>'; }
    var ratio = c.tri > 0 ? U.fmt(nm / c.tri, 1) + " : 1" : "n/a";
    return '<div class="stats">' + U.stat(U.fmt(r.ltifr), "LTIFR") + U.stat(U.fmt(r.trir), "TRIR") + U.stat(U.fmt(r.sev), "Severity rate") +
      U.stat(ratio, "Near misses per recordable injury") + "</div>" +
      '<p class="small muted" style="margin:8px 0 0">' + nm + " near miss" + (nm === 1 ? "" : "es") + " logged on this site in " + esc(U.monthLabel(m)) + ". Rates are per " + base.toLocaleString("en-US") + " hours worked.</p>";
  }
  function barChart(title, labels, vals, tips) {
    var W = 320, H = 168, pl = 30, pr = 6, pb = 26, pt = 24, n = vals.length, bw = (W - pl - pr) / n, max = 0, g = "", any = false, ph = H - pb - pt;
    vals.forEach(function (v) { if (v != null) { any = true; if (v > max) { max = v; } } });
    if (max <= 0) { max = 1; }
    [0, 0.5, 1].forEach(function (f) {
      var y = H - pb - ph * f;
      g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="ch-grid"/><text x="' + (pl - 4) + '" y="' + (y + 3) + '" text-anchor="end" class="ch-gl">' + U.fmt(max * f, max >= 10 ? 0 : 1) + "</text>";
    });
    vals.forEach(function (v, i) {
      var x0 = pl + i * bw, cx = x0 + bw / 2, h = v == null ? 0 : v === 0 ? 2 : Math.max(2, ph * v / max), y = H - pb - h;
      var tip = tips && tips[i] ? tips[i] : labels[i] + ": " + (v == null ? "no data" : U.fmt(v));
      g += '<g class="ch-col" tabindex="0" role="img" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><rect class="ch-hit" x="' + x0 + '" y="' + (pt - 12) + '" width="' + bw + '" height="' + (H - pt + 12) + '"/>' +
        (v == null ? '<line class="ch-none" x1="' + (cx - bw * 0.3) + '" x2="' + (cx + bw * 0.3) + '" y1="' + (H - pb - 1) + '" y2="' + (H - pb - 1) + '"/><text x="' + cx + '" y="' + (H - pb - 7) + '" text-anchor="middle" class="ch-na">n/a</text>' :
          '<rect class="ch-bar' + (v === 0 ? " ch-zero" : "") + '" x="' + (cx - bw * 0.35) + '" y="' + y + '" width="' + bw * 0.7 + '" height="' + h + '" rx="3"/><text x="' + cx + '" y="' + (y - 4) + '" text-anchor="middle" class="ch-val">' + U.fmt(v) + "</text>") +
        '<text x="' + cx + '" y="' + (H - 9) + '" text-anchor="middle" class="ch-lab">' + esc(labels[i]) + "</text></g>";
    });
    if (!any) { g += '<text x="' + (W / 2) + '" y="' + (H / 2 - 6) + '" text-anchor="middle" class="ch-empty">No data yet</text>'; }
    return '<figure class="chart"><figcaption>' + esc(title) + '</figcaption><svg viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="' + esc(title + " by month") + '">' + g + '</svg><div class="chart-tip" role="status" hidden></div></figure>';
  }
  function sparkSvg(title, labels, vals, tips) {
    var W = 240, H = 64, p = 10, n = vals.length, max = 0, pts = [], line = "", dots = "", seg = [];
    vals.forEach(function (v) { if (v != null && v > max) { max = v; } });
    if (max <= 0) { max = 1; }
    vals.forEach(function (v, i) { pts.push(v == null ? null : [p + i * (W - 2 * p) / Math.max(1, n - 1), H - p - (H - 2 * p) * v / max]); });
    function flush() { if (seg.length > 1) { line += '<polyline class="sp-line" points="' + seg.join(" ") + '"/>'; } seg = []; }
    pts.forEach(function (q) { if (q) { seg.push(q[0].toFixed(1) + "," + q[1].toFixed(1)); } else { flush(); } });
    flush();
    pts.forEach(function (q, i) {
      if (q) { dots += '<g class="sp-pt" tabindex="0" role="img" data-tip="' + esc(tips[i]) + '" aria-label="' + esc(tips[i]) + '"><circle class="ch-hit" cx="' + q[0] + '" cy="' + q[1] + '" r="14"/><circle class="sp-dot" cx="' + q[0] + '" cy="' + q[1] + '" r="4"/></g>'; }
    });
    var last = vals.length ? vals[vals.length - 1] : null;
    return '<figure class="chart spark-fig"><figcaption>' + esc(title) + ' <span class="small muted">latest ' + (last == null ? "n/a" : U.fmt(last)) + '</span></figcaption><svg class="spark" viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="' + esc(title + " six month trend") + '">' + line + dots + '</svg><div class="chart-tip" role="status" hidden></div></figure>';
  }
  function series(months, all, base, key, name, cnt) {
    var labels = [], vals = [], tips = [];
    months.forEach(function (mm) {
      var d = all[mm], r = d ? U.rates(d, base) : null;
      labels.push(U.monthLabel(mm).slice(0, 3));
      vals.push(r ? r[key] : null);
      tips.push(U.monthLabel(mm) + ": " + (r ? name + " " + U.fmt(r[key]) + " (" + (Number(d[cnt]) || 0) + " " + (cnt === "lti" ? "LTI" : cnt === "tri" ? "recordable" : "days lost") + " in " + Number(d.hrs).toLocaleString("en-US") + " h)" : "no hours entered"));
    });
    return { labels: labels, vals: vals, tips: tips };
  }
  function bindTips() {
    $$(".chart").forEach(function (fig) {
      var tip = $(".chart-tip", fig);
      if (!tip) { return; }
      function hide() { tip.hidden = true; $$(".on", fig).forEach(function (c) { c.classList.remove("on"); }); }
      function show(el) {
        $$(".on", fig).forEach(function (c) { c.classList.remove("on"); });
        el.classList.add("on");
        tip.textContent = el.getAttribute("data-tip"); tip.hidden = false;
        var fr = fig.getBoundingClientRect(), er = el.getBoundingClientRect(), half = tip.offsetWidth / 2, x = er.left - fr.left + er.width / 2;
        x = Math.max(half + 4, Math.min(fr.width - half - 4, x));
        tip.style.left = x + "px"; tip.style.top = Math.max(0, er.top - fr.top - tip.offsetHeight - 6) + "px";
      }
      $$("[data-tip]", fig).forEach(function (el) {
        el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { show(el); } });
        el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hide(); } });
        el.addEventListener("click", function () { show(el); });
        el.addEventListener("focus", function () { show(el); });
        el.addEventListener("blur", hide);
      });
    });
  }
  function kpiView() {
    var m = kpiMonth(), id = A.siteId(), all = sget("kpi", {}), d = all[m] || {}, base = A.sget("kpibase", 1000000);
    var months = U.monthsBack(24);
    if (months.indexOf(m) === -1) { months.unshift(m); }
    var year = m.slice(0, 4), ytd = { hrs: 0, lti: 0, tri: 0, lost: 0 };
    Object.keys(all).forEach(function (k) {
      if (k.slice(0, 4) === year && k <= m) { ["hrs", "lti", "tri", "lost"].forEach(function (f) { ytd[f] += Number(all[k][f]) || 0; }); }
    });
    var yr = U.rates(ytd, base), m6 = U.monthsBack(6, m).reverse();
    var rows = m6.map(function (mm) { var x = all[mm]; return { m: mm, d: x || null, r: x ? U.rates(x, base) : null }; });
    function field(k, label, step) {
      return '<div class="field"><label for="k-' + k + '">' + label + '</label><input id="k-' + k + '" type="number" inputmode="' + (k === "hrs" ? "decimal" : "numeric") + '" min="0" step="' + step + '" value="' + (d[k] != null ? esc(d[k]) : "") + '"></div>';
    }
    var prev = all[U.monthsBack(2, m)[1]], pr = prev ? U.rates(prev, base) : null, cur = U.rates(d, base), trend = "";
    if (pr && cur) {
      var dl = cur.ltifr - pr.ltifr;
      trend = '<p class="small" style="margin:8px 0 0"><strong>LTIFR vs previous month:</strong> ' + (Math.abs(dl) < 0.005 ? "no change" : (dl > 0 ? "▲ up " : "▼ down ") + U.fmt(Math.abs(dl))) + "</p>";
    }
    return U.back("#/manage", "Manage") + pageHead("KPI calculators", "LTIFR, TRIR and severity rate for " + A.siteName() + ".") +
      '<div class="card no-print"><form id="kpi-form" novalidate><div class="field-row"><div class="field"><label for="k-month">Month</label><select id="k-month">' +
      months.map(function (x) { return '<option value="' + x + '"' + (x === m ? " selected" : "") + ">" + esc(U.monthLabel(x)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="k-base">Rate basis (hours)</label><select id="k-base"><option value="1000000"' + (base === 1000000 ? " selected" : "") + '>per 1,000,000 hours</option><option value="200000"' + (base === 200000 ? " selected" : "") + ">per 200,000 hours</option></select></div></div>" +
      '<div class="field-row">' + field("hrs", "Man-hours worked", "any") + field("lti", "Lost-time injuries (LTI)", "1") + "</div>" +
      '<div class="field-row">' + field("tri", "Total recordable injuries (TRI)", "1") + field("lost", "Days lost", "1") + "</div>" +
      '<div class="field-row">' + field("fat", "Fatalities", "1") + field("fac", "First-aid cases", "1") + "</div>" +
      '<div class="btn-row"><button type="submit" class="btn btn-primary">Save month</button>' + (all[m] ? '<button type="button" class="btn btn-danger" id="k-del">Delete this month</button>' : "") + "</div></form></div>" +
      '<div class="card"><h2>' + esc(U.monthLabel(m)) + '</h2><div id="kpi-preview" aria-live="polite">' + kpiPreview(d, base, m) + "</div>" + trend + "</div>" +
      '<div class="card"><h2>Year to date (' + esc(year) + ")</h2>" + (yr ? '<div class="stats">' + U.stat(U.fmt(yr.ltifr), "LTIFR") + U.stat(U.fmt(yr.trir), "TRIR") + U.stat(U.fmt(yr.sev), "Severity rate") + "</div>" +
        '<p class="small muted" style="margin:8px 0 0">' + ytd.hrs.toLocaleString("en-US") + " hours, " + ytd.lti + " LTI, " + ytd.tri + " recordable, " + ytd.lost + " days lost since January.</p>" : '<div class="empty">No hours entered for ' + esc(year) + " yet.</div>") + "</div>" +
      '<div class="card"><h2>Six-month trend</h2><p class="small muted">Tap or hover a bar for the figures. n/a means no hours entered that month.</p>' + (function () {
        var a = series(m6, all, base, "ltifr", "LTIFR", "lti"), b = series(m6, all, base, "trir", "TRIR", "tri");
        return barChart("LTIFR", a.labels, a.vals, a.tips) + barChart("TRIR", b.labels, b.vals, b.tips);
      })() +
      '<div class="table-wrap"><table class="nowrap"><thead><tr><th>Month</th><th>Hours</th><th>LTI</th><th>TRI</th><th>Days lost</th><th>LTIFR</th><th>TRIR</th><th>Sev.</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return "<tr><td>" + esc(U.monthLabel(x.m)) + "</td>" + (x.d ? "<td>" + esc(x.d.hrs) + "</td><td>" + esc(x.d.lti) + "</td><td>" + esc(x.d.tri) + "</td><td>" + esc(x.d.lost) + "</td><td>" + (x.r ? U.fmt(x.r.ltifr) : "-") + "</td><td>" + (x.r ? U.fmt(x.r.trir) : "-") + "</td><td>" + (x.r ? U.fmt(x.r.sev) : "-") + "</td>" : '<td colspan="7" class="muted">No data</td>') + "</tr>";
      }).join("") + "</tbody></table></div></div>" +
      '<div class="card"><h2>How these are worked out</h2><ul><li><strong>LTIFR</strong> = lost-time injuries x basis / hours worked.</li><li><strong>TRIR</strong> = recordable injuries x basis / hours worked.</li><li><strong>Severity rate</strong> = days lost x basis / hours worked.</li><li><strong>Near-miss ratio</strong> = near misses logged / recordable injuries.</li></ul>' +
      '<div class="callout warn"><strong>Use your required definitions</strong>Clients, authorities and companies differ on what counts as lost-time or recordable and on the basis (200,000 or 1,000,000 hours). Use the definitions your client or company requires.</div></div>';
  }
  function bindKpi() {
    var base = A.sget("kpibase", 1000000);
    on("#k-month", "change", function () { KS.month = $("#k-month").value; A.render(); });
    on("#k-base", "change", function () { A.store.set("kpibase", +$("#k-base").value); A.render(); });
    var form = $("#kpi-form");
    if (!form) { return; }
    form.addEventListener("input", function () { $("#kpi-preview").innerHTML = kpiPreview(kpiRead(), base, kpiMonth()); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = kpiRead(), bad = ["hrs", "lti", "tri", "lost", "fat", "fac"].filter(function (k) { return isNaN(d[k]) || d[k] < 0 || (k !== "hrs" && d[k] % 1 !== 0); });
      if (!(d.hrs > 0)) { toast("Enter man-hours worked (more than 0)", true); $("#k-hrs").focus(); return; }
      if (bad.length) { toast("Enter whole numbers of 0 or more for injury counts", true); $("#k-" + bad[0]).focus(); return; }
      if (d.tri < d.lti) { toast("Recordable injuries must be at least the lost-time injuries", true); $("#k-tri").focus(); return; }
      var all = sget("kpi", {}); all[kpiMonth()] = d; sset("kpi", all);
      toast("Saved " + U.monthLabel(kpiMonth())); A.render();
    });
    on("#k-del", "click", function () {
      confirmDlg("Delete this month?", "The figures for " + U.monthLabel(kpiMonth()) + " will be removed.", "Delete", function () {
        var all = sget("kpi", {}); delete all[kpiMonth()]; sset("kpi", all); A.render(); toast("Month deleted");
      });
    });
  }

  /* ---------- Sites ---------- */
  function sitesView() {
    var cur = A.siteId();
    return U.back("#/manage", "Manage") + pageHead("Sites", "Each site keeps its own checklists, logs, registers and documents.") +
      '<div class="card no-print"><h2>Add a site</h2><form id="site-form" class="field-row"><div class="field"><label for="site-name">Site or project name</label><input id="site-name" type="text" maxlength="60" autocomplete="off" required></div>' +
      '<div class="field" style="align-self:end"><button type="submit" class="btn btn-primary">Add site</button></div></form></div>' +
      '<div class="card list-card">' + sites().map(function (s) {
        return '<div class="row-link row-wrap"><span class="grow"><strong>' + esc(s.name) + "</strong>" + (s.id === cur ? ' <span class="badge info">Current</span>' : "") + "</span>" +
          (s.id !== cur ? '<button type="button" class="btn btn-sm" data-site-go="' + esc(s.id) + '">Switch</button>' : "") +
          '<button type="button" class="btn btn-sm" data-site-rename="' + esc(s.id) + '">Rename</button>' +
          (s.id !== "main" ? '<button type="button" class="btn btn-sm btn-danger" data-site-del="' + esc(s.id) + '">Delete</button>' : "") + "</div>";
      }).join("") + "</div>" + (sites().length === 1 ? A.emptyState("site", "Add your second site", "Running several projects? Each site keeps its own checklists, logs and registers.", ["Add a site", "focus:#site-name"]) : "") + U.siteTable();
  }
  function bindSites() {
    on("#site-form", "submit", function (e) {
      e.preventDefault();
      var n = val("#site-name");
      if (!n) { return; }
      var list = sites();
      if (list.length >= 25) { toast("Up to 25 sites are supported", true); return; }
      if (list.some(function (s) { return s.name.toLowerCase() === n.toLowerCase(); })) { toast("A site with that name already exists", true); return; }
      list.push({ id: U.uid("s"), name: n }); saveSites(list); A.render(); toast("Site added");
    });
    $$("[data-site-rename]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-site-rename"), s = sites().filter(function (x) { return x.id === id; })[0];
        A.openModal('<h2>Rename site</h2><form id="rn-form"><div class="field"><label for="rn-n">Site name</label><input id="rn-n" type="text" maxlength="60" value="' + esc(s.name) + '" required></div><div class="btn-row"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
          $("#rn-n").focus();
          $("#rn-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var n = val("#rn-n"); if (!n) { return; }
            saveSites(sites().map(function (x) { return x.id === id ? { id: x.id, name: n } : x; }));
            A.closeModal(); A.render(); toast("Site renamed");
          });
        });
      });
    });
    $$("[data-site-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-site-del");
        confirmDlg("Delete " + A.siteName(id) + "?", "All checklists, logs, registers, documents and photos for this site are permanently removed from this device.", "Delete site", function () {
          var prefix = "hse.site." + id + ".";
          try { Object.keys(localStorage).filter(function (k) { return k.indexOf(prefix) === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
          saveSites(sites().filter(function (x) { return x.id !== id; }));
          if (A.siteId() === id) { A.setSite("main"); }
          A.photoClearSite(id).then(function () { A.render(); toast("Site deleted"); });
        });
      });
    });
  }

  /* ---------- Contractors ---------- */
  var CRIT = X.contractorCriteria;
  function band(avg) {
    return avg >= 4.5 ? ["success", "Strong"] : avg >= 3.5 ? ["info", "Satisfactory"] : avg >= 2.5 ? ["warning", "Needs improvement"] : ["danger", "Unsatisfactory"];
  }
  function avgOf(scores) {
    var s = 0, n = 0;
    CRIT.forEach(function (c) { if (scores[c.k]) { s += +scores[c.k]; n++; } });
    return n ? s / n : 0;
  }
  function contractorsView(id) {
    var list = sget("contractors", []);
    if (id) {
      var c = list.filter(function (x) { return x.id === id; })[0];
      if (!c) { return A.notFound(); }
      var revs = (c.reviews || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      return U.back("#/manage/contractors", "All contractors") + pageHead(c.name, (c.trade || "Trade not set") + " - " + A.siteName()) +
        '<div class="card no-print"><h2>New review</h2><form id="rv-form" novalidate><div class="field"><label for="rv-date">Review date</label><input id="rv-date" type="date" value="' + today() + '"></div>' +
        CRIT.map(function (k) {
          return '<div class="field"><label for="rv-' + k.k + '">' + esc(k.label) + '</label><select id="rv-' + k.k + '" data-rv>' + [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (n === 3 ? " selected" : "") + ">" + n + (n === 5 ? " - Excellent" : n === 3 ? " - Acceptable" : n === 1 ? " - Poor" : "") + "</option>"; }).join("") + "</select></div>";
        }).join("") + '<div class="field"><label for="rv-note">Notes</label><textarea id="rv-note" placeholder="Evidence, issues raised, agreed improvements"></textarea></div>' +
        '<div class="result-box" aria-live="polite" id="rv-avg"></div><div class="btn-row"><button type="submit" class="btn btn-primary">Save review</button></div></form></div>' +
        '<div class="card"><h2>Review history</h2>' + (revs.length ? revs.map(function (r, i) {
          var b = band(r.avg);
          return '<div class="log-entry"><header><strong>' + esc(r.date) + '</strong><span><span class="badge ' + b[0] + '">' + U.fmt(r.avg, 1) + " " + b[1] + '</span> <button type="button" class="btn btn-sm btn-ghost no-print" data-rv-del="' + esc(r.id) + '" aria-label="Delete review of ' + esc(r.date) + '">Delete</button></span></header><div class="small">' +
            CRIT.map(function (k) { return esc(k.label) + ": " + esc(r.scores[k.k]); }).join(" &middot; ") + "</div>" + (r.note ? '<div class="small muted">' + esc(r.note) + "</div>" : "") + (i === 0 && revs.length > 1 ? '<div class="small muted">Change from previous: ' + (r.avg - revs[1].avg >= 0 ? "+" : "") + U.fmt(r.avg - revs[1].avg, 1) + "</div>" : "") + "</div>";
        }).join("") : '<div class="empty">No reviews yet.</div>') + "</div>" +
        '<div class="btn-row no-print"><button type="button" class="btn btn-sm" data-print>Print scorecard</button><button type="button" class="btn btn-sm btn-danger" id="ct-del">Delete contractor</button></div>' +
        '<p class="small muted">Bands (Strong 4.5+, Satisfactory 3.5+, Needs improvement 2.5+) are a suggested guide. Use your own approval thresholds.</p>';
    }
    return U.back("#/manage", "Manage") + pageHead("Contractor scorecards", "Score subcontractors on five criteria and keep the history.") +
      '<div class="card no-print"><h2>Add a contractor</h2><form id="ct-form"><div class="field-row"><div class="field"><label for="ct-name">Company name</label><input id="ct-name" type="text" maxlength="80" required autocomplete="off"></div>' +
      '<div class="field"><label for="ct-trade">Trade</label><input id="ct-trade" type="text" maxlength="60" placeholder="e.g. Scaffolding" autocomplete="off"></div></div><button type="submit" class="btn btn-primary">Add contractor</button></form></div>' +
      (list.length ? '<div class="card"><div class="table-wrap"><table class="nowrap"><thead><tr><th>Contractor</th><th>Latest</th>' + CRIT.map(function (k) { return "<th>" + esc(k.label.split(" ")[0]) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        list.map(function (c) {
          var r = (c.reviews || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0], b = r ? band(r.avg) : null;
          return '<tr><td><a href="#/manage/contractors/' + esc(c.id) + '"><strong>' + esc(c.name) + '</strong></a><br><span class="small muted">' + esc(c.trade || "") + "</span></td><td>" + (r ? '<span class="badge ' + b[0] + '">' + U.fmt(r.avg, 1) + "</span>" : "-") + "</td>" +
            CRIT.map(function (k) { return "<td>" + (r ? esc(r.scores[k.k]) : "-") + "</td>"; }).join("") + "</tr>";
        }).join("") + '</tbody></table></div><p class="small muted" style="margin:8px 0 0">Columns show the latest review scores out of 5. Tap a name for history.</p></div>' : A.emptyState("clip", "No contractors yet", "Score subcontractors on five criteria and keep a review history.", ["Add First Contractor", "focus:#ct-name"]));
  }
  function bindContractors(id) {
    var list = sget("contractors", []);
    if (!id) {
      on("#ct-form", "submit", function (e) {
        e.preventDefault();
        var n = val("#ct-name"); if (!n) { return; }
        var c = { id: U.uid("c"), name: n, trade: val("#ct-trade"), reviews: [] };
        list.push(c); sset("contractors", list); toast("Contractor added"); location.hash = "#/manage/contractors/" + c.id;
      });
      return;
    }
    var c = list.filter(function (x) { return x.id === id; })[0];
    if (!c) { return; }
    function scores() { var o = {}; CRIT.forEach(function (k) { o[k.k] = +$("#rv-" + k.k).value; }); return o; }
    function upd() { var a = avgOf(scores()), b = band(a); $("#rv-avg").innerHTML = '<div class="small">Average score</div><div class="result-big">' + U.fmt(a, 1) + " / 5</div><p style=\"margin:4px 0 0\"><span class=\"badge " + b[0] + '">' + b[1] + "</span></p>"; }
    if ($("#rv-avg")) { upd(); $$("[data-rv]").forEach(function (s) { s.addEventListener("change", upd); }); }
    on("#rv-form", "submit", function (e) {
      e.preventDefault();
      var sc = scores();
      c.reviews = c.reviews || [];
      c.reviews.push({ id: U.uid("r"), date: $("#rv-date").value || today(), scores: sc, avg: avgOf(sc), note: val("#rv-note") });
      sset("contractors", list); toast("Review saved"); A.render();
    });
    $$("[data-rv-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        confirmDlg("Delete this review?", "This cannot be undone.", "Delete", function () {
          var rid = b.getAttribute("data-rv-del"); c.reviews = c.reviews.filter(function (r) { return r.id !== rid; }); sset("contractors", list); A.render();
        });
      });
    });
    on("#ct-del", "click", function () {
      confirmDlg("Delete " + c.name + "?", "The contractor and all of its reviews are removed.", "Delete", function () {
        sset("contractors", list.filter(function (x) { return x.id !== id; })); location.hash = "#/manage/contractors"; toast("Contractor deleted");
      });
    });
  }

  /* ---------- Documents and expiry ---------- */
  function docsFiltered() {
    return sget("docs", []).filter(function (d) {
      var st = U.docStatus(d).key;
      if (DS.status !== "all" && (DS.status === "soon" ? st !== "soon" : st !== DS.status)) { return false; }
      if (DS.cat !== "all" && d.cat !== DS.cat) { return false; }
      if (DS.q) { return (d.name + " " + d.holder + " " + d.cat).toLowerCase().indexOf(DS.q.toLowerCase()) !== -1; }
      return true;
    }).sort(function (a, b) { return (a.exp || "9999") < (b.exp || "9999") ? -1 : 1; });
  }
  function tpiCard(all) {
    var t = all.filter(function (d) { return d.cat === X.docCategories[0]; }), c = { valid: 0, soon: 0, expired: 0 }, n = t.length;
    if (!n) { return A.emptyState("cert", "No TPI or equipment certificates yet", "Track third-party inspection, lifting gear and plant certificates so nothing lapses on site.", ["Add TPI Certificate", "focus:#dc-name"]); }
    t.forEach(function (d) { c[U.docStatus(d).key]++; });
    return '<div class="card"><div class="readiness">' + A.ringSvg([{ v: c.valid / n, cls: "rg-ok" }, { v: c.soon / n, cls: "rg-warn" }, { v: c.expired / n, cls: "rg-bad" }], c.valid + "/" + n, "TPI and lifting equipment: " + c.valid + " valid, " + c.soon + " expiring, " + c.expired + " expired", 96) +
      '<div><h3 style="margin-bottom:6px">TPI &amp; Lifting / Equipment</h3><p style="margin:0;display:flex;flex-wrap:wrap;gap:6px"><span class="badge success">✔ ' + c.valid + ' valid</span><span class="badge warning">⚠ ' + c.soon + ' expiring</span><span class="badge danger">⛔ ' + c.expired + " expired</span></p></div></div></div>";
  }
  function docsView() {
    var all = sget("docs", []), list = docsFiltered(), c = { expired: 0, soon: 0, valid: 0 };
    var tpiDue = 0, tpiAll = 0;
    all.forEach(function (d) { c[U.docStatus(d).key]++; if (d.cat === X.docCategories[0]) { tpiAll++; if (U.docStatus(d).key !== "valid") { tpiDue++; } } });
    return U.back("#/manage", "Manage") + pageHead("Document and expiry tracker", "Certificates, medicals, permits and more for " + A.siteName() + ".") +
      '<div class="stats">' + U.stat(c.expired, "Expired", c.expired ? "danger" : "") + U.stat(c.soon, "Due in 30 days", c.soon ? "warning" : "") + U.stat(c.valid, "Valid") +
      U.stat(tpiDue + " / " + tpiAll, "TPI & lifting: due or expired / total", tpiDue ? "warning" : "") + "</div>" + tpiCard(all) +
      '<details class="acc no-print"' + (all.length ? "" : " open") + '><summary><span class="acc-title">Add a document</span></summary><div class="acc-body"><form id="doc-form" novalidate>' +
      '<div class="field"><label for="dc-name">Document</label><input id="dc-name" type="text" maxlength="100" placeholder="e.g. Mobile crane annual certificate" autocomplete="off" list="dc-presets"><datalist id="dc-presets">' + X.tpiPresets.map(function (p) { return '<option value="' + esc(p) + '">'; }).join("") + '</datalist></div>' +
      '<div class="field-row"><div class="field"><label for="dc-cat">Category</label><select id="dc-cat">' + X.docCategories.map(function (k) { return "<option>" + esc(k) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="dc-exp">Expiry date</label><input id="dc-exp" type="date"></div></div>' +
      '<div class="field"><label for="dc-holder">Holder / equipment</label><input id="dc-holder" type="text" maxlength="100" placeholder="Person, company or plant number" autocomplete="off"></div>' +
      '<button type="submit" class="btn btn-primary">Add document</button></form></div></details>' +
      '<div class="no-print">' + A.chipsHtml([["all", "All"], ["expired", "Expired"], ["soon", "Expiring"], ["valid", "Valid"]], DS.status, "data-dstatus", "Status filter") +
      '<div class="field-row"><div class="field"><label for="dc-fcat">Category</label><select id="dc-fcat"><option value="all">All categories</option>' + X.docCategories.map(function (k) { return "<option" + (DS.cat === k ? " selected" : "") + ">" + esc(k) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="dc-q">Search</label><input id="dc-q" type="search" value="' + esc(DS.q) + '" autocomplete="off"></div></div></div>' +
      (list.length ? list.map(function (d) {
        var s = U.docStatus(d);
        return '<div class="card sev-card sev-' + s.key + '"><div class="act-head"><strong>' + esc(d.name) + '</strong><span class="badge ' + s.cls + '">' + esc(s.label) + '</span></div><p class="small muted" style="margin:4px 0 8px">' + esc(d.cat) + (d.holder ? " &middot; " + esc(d.holder) : "") + " &middot; Expires " + esc(d.exp || "not set") + '</p><div class="btn-row no-print">' +
          '<button type="button" class="btn btn-sm btn-primary" data-doc-renew="' + esc(d.id) + '">Renew</button>' + (d.exp ? '<button type="button" class="btn btn-sm" data-doc-ics="' + esc(d.id) + '">Calendar reminder</button>' : "") +
          '<button type="button" class="btn btn-sm btn-ghost" data-doc-del="' + esc(d.id) + '" aria-label="Delete ' + esc(d.name) + '">Delete</button></div></div>';
      }).join("") : (all.length ? A.emptyState("cert", "Nothing here", "No documents match these filters.", null) : "")) +
      '<div class="btn-row no-print"><button type="button" class="btn" id="doc-ics-all">Download all reminders (.ics)</button><button type="button" class="btn" data-print>Print list</button></div>' +
      '<p class="small muted">Reminders are calendar events with alerts 14 and 7 days before expiry, created when you open the downloaded file in your calendar app. This app does not send push notifications.</p>';
  }
  function icsFold(line) {
    var out = [], s = line;
    while (s.length > 60) { out.push(s.slice(0, 60)); s = " " + s.slice(60); }
    out.push(s);
    return out.join("\r\n");
  }
  function icsEsc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function icsFor(docs) {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dubai HSE Guide//Document Tracker//EN", "CALSCALE:GREGORIAN"];
    docs.forEach(function (d) {
      var title = d.name + (d.holder ? " (" + d.holder + ")" : "");
      L.push("BEGIN:VEVENT", "UID:" + d.id + "@dubai-hse-guide", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + d.exp.replace(/-/g, ""), "DTEND;VALUE=DATE:" + A.addDays(d.exp, 1).replace(/-/g, ""),
        "SUMMARY:" + icsEsc("Expires: " + title), "DESCRIPTION:" + icsEsc(d.cat + " - renew before expiry. Site: " + A.siteName()));
      ["P14D", "P7D"].forEach(function (t) { L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc("Expiring soon: " + title), "TRIGGER:-" + t, "END:VALARM"); });
      L.push("END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.map(icsFold).join("\r\n") + "\r\n";
  }
  function bindDocs() {
    $$("[data-dstatus]").forEach(function (b) { b.addEventListener("click", function () { DS.status = b.getAttribute("data-dstatus"); A.render(); }); });
    on("#dc-fcat", "change", function () { DS.cat = $("#dc-fcat").value; A.render(); });
    on("#dc-q", "input", function () {
      DS.q = $("#dc-q").value;
      var pos = $("#dc-q").selectionStart; A.render();
      var q = $("#dc-q"); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) {} }
    });
    on("#doc-form", "submit", function (e) {
      e.preventDefault();
      var n = val("#dc-name"); if (!n) { toast("Enter the document name", true); return; }
      var exp = $("#dc-exp").value; if (!exp) { toast("Enter an expiry date", true); return; }
      var l = sget("docs", []); l.push({ id: U.uid("d"), name: n, cat: $("#dc-cat").value, exp: exp, holder: val("#dc-holder") });
      sset("docs", l); toast("Document added"); A.render();
    });
    $$("[data-doc-renew]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-doc-renew"), l = sget("docs", []), d = l.filter(function (x) { return x.id === id; })[0];
        A.openModal('<h2>Renew document</h2><p class="small muted">' + esc(d.name) + '</p><form id="rn-form"><div class="field"><label for="rn-d">New expiry date</label><input id="rn-d" type="date" value="' + esc(d.exp || "") + '" required></div><div class="btn-row"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
          $("#rn-form").addEventListener("submit", function (e) {
            e.preventDefault();
            if (!$("#rn-d").value) { return; }
            d.exp = $("#rn-d").value; sset("docs", l); A.closeModal(); A.render(); toast("Expiry updated");
          });
        });
      });
    });
    $$("[data-doc-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-doc-del"), l = sget("docs", []), i = l.map(function (x) { return x.id; }).indexOf(id), item = l.splice(i, 1)[0];
        sset("docs", l); A.render();
        A.showUndo("Document deleted", function () { var l2 = sget("docs", []); l2.splice(Math.min(i, l2.length), 0, item); sset("docs", l2); A.render(); toast("Document restored"); });
      });
    });
    $$("[data-doc-ics]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-doc-ics"), d = sget("docs", []).filter(function (x) { return x.id === id; })[0];
        A.download("reminder-" + nameOf(d.name) + ".ics", icsFor([d]), "text/calendar;charset=utf-8");
      });
    });
    on("#doc-ics-all", "click", function () {
      var l = sget("docs", []).filter(function (d) { return d.exp && d.exp >= today(); });
      if (!l.length) { toast("No upcoming expiry dates to export", true); return; }
      A.download("document-reminders-" + nameOf(A.siteName()) + ".ics", icsFor(l), "text/calendar;charset=utf-8");
    });
  }

  /* ---------- Action register ---------- */
  function actionsView() {
    var list = A.getActions(), t = today(), open = list.filter(function (a) { return a.status !== "Closed"; });
    var overdue = open.filter(function (a) { return a.due && a.due < t; }), ot = U.onTimePct(list);
    var shown = list.filter(function (a) {
      return AS.f === "all" ? true : AS.f === "critical" ? (a.status !== "Closed" && a.sev === "Critical") : AS.f === "closed" ? a.status === "Closed" : AS.f === "overdue" ? (a.status !== "Closed" && a.due && a.due < t) : a.status !== "Closed";
    }).sort(function (a, b) { return (a.due || "9999") < (b.due || "9999") ? -1 : 1; });
    return U.back("#/manage", "Manage") + pageHead("Corrective action register", "Defects, audit findings and agreed actions for " + A.siteName() + ".") +
      '<div class="stats">' + U.stat(open.length, "Open") + U.stat(overdue.length, "Overdue", overdue.length ? "danger" : "") + U.stat(list.length - open.length, "Closed") + U.stat(ot == null ? "-" : ot + "%", "Closed on time") + "</div>" +
      '<details class="acc no-print"' + (list.length ? "" : " open") + '><summary><span class="acc-title">Add an action</span></summary><div class="acc-body"><form id="act-form" novalidate>' +
      '<div class="field"><label for="ac-t">Action or finding</label><textarea id="ac-t" required></textarea></div>' +
      '<div class="field-row"><div class="field"><label for="ac-s">Severity</label><select id="ac-s"><option>Low</option><option selected>Medium</option><option>High</option><option>Critical</option></select></div><div class="field"><label for="ac-d">Due date</label><input id="ac-d" type="date" value="' + A.addDays(t, 7) + '"></div></div>' +
      '<div class="field-row"><div class="field"><label for="ac-o">Owner</label><input id="ac-o" type="text" autocomplete="off"></div><div class="field"><label for="ac-src">Source</label><input id="ac-src" type="text" placeholder="e.g. Weekly inspection" autocomplete="off"></div></div>' +
      '<button type="submit" class="btn btn-primary">Add action</button></form></div></details>' +
      A.chipsHtml([["all", "All"], ["critical", "Critical"], ["open", "Open"], ["overdue", "Overdue"], ["closed", "Closed"]], AS.f, "data-afilter", "Action filter") +
      (shown.length ? shown.map(function (a) {
        var od = a.status !== "Closed" && a.due && a.due < t;
        return '<div class="card sev-card ' + (a.status === "Closed" ? "sev-valid" : A.sevClass(a.sev)) + '"><div class="act-head"><strong>' + esc(a.title) + "</strong><span>" + sevBadge(a.sev) + (od ? ' <span class="badge sev-expired"><span class="si" aria-hidden="true">⛔</span>Overdue</span>' : "") + (a.status === "Closed" ? ' <span class="badge sev-valid"><span class="si" aria-hidden="true">✔</span>Closed</span>' : "") + '</span></div><p class="small muted" style="margin:4px 0 8px">' +
          (a.src ? "Source: " + esc(a.src) + " &middot; " : "") + "Owner: " + esc(a.owner || "not assigned") + " &middot; Due: " + esc(a.due || "not set") + " &middot; Opened: " + esc(a.opened) + (a.closed ? " &middot; Closed: " + esc(a.closed) : "") + (a.note ? "<br>" + esc(a.note) : "") + '</p>' +
          '<div class="btn-row no-print"><label class="visually-hidden" for="st-' + esc(a.id) + '">Status</label><select id="st-' + esc(a.id) + '" data-act-status="' + esc(a.id) + '">' + ["Open", "In progress", "Closed"].map(function (s) { return "<option" + (a.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" +
          '<button type="button" class="btn btn-sm btn-primary" data-act-share="' + esc(a.id) + '">Share</button><button type="button" class="btn btn-sm" data-act-edit="' + esc(a.id) + '">Edit</button><button type="button" class="btn btn-sm btn-ghost" data-act-del="' + esc(a.id) + '">Delete</button></div>' + A.photoToolsHtml(a.ref || (A.siteId() + "|act|" + a.id + "#0"), true) + "</div>";
      }).join("") : (list.length ? A.emptyState("flag", "Nothing here", "No actions match this filter.", null) : A.emptyState("flag", "No actions yet", "Defects you log from checklists land here automatically, or add one now.", ["Log First Defect", "defect"]))) +
      '<div class="btn-row no-print"><button type="button" class="btn" data-print>Print register</button></div>';
  }
  function bindActions() {
    $$("[data-afilter]").forEach(function (b) { b.addEventListener("click", function () { AS.f = b.getAttribute("data-afilter"); A.render(); }); });
    on("#act-form", "submit", function (e) {
      e.preventDefault();
      var t = val("#ac-t"); if (!t) { toast("Describe the action", true); return; }
      A.addAction({ title: t, sev: $("#ac-s").value, due: $("#ac-d").value, owner: val("#ac-o"), src: val("#ac-src") });
      toast("Action added"); A.render();
    });
    $$("[data-act-status]").forEach(function (s) {
      s.addEventListener("change", function () {
        var l = A.getActions(), a = l.filter(function (x) { return x.id === s.getAttribute("data-act-status"); })[0];
        a.status = s.value;
        if (a.status === "Closed") { a.closed = today(); } else { delete a.closed; }
        A.saveActions(l); A.render(); toast("Status: " + a.status);
      });
    });
    $$("[data-act-share]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = A.getActions().filter(function (x) { return x.id === b.getAttribute("data-act-share"); })[0];
        A.shareText("Defect - " + A.siteName(), A.actionText(a));
      });
    });
    $$("[data-act-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-act-del"), l = A.getActions(), i = l.map(function (x) { return x.id; }).indexOf(id), item = l.splice(i, 1)[0];
        A.saveActions(l); A.render();
        A.showUndo("Action deleted", function () { var l2 = A.getActions(); l2.splice(Math.min(i, l2.length), 0, item); A.saveActions(l2); A.render(); toast("Action restored"); });
      });
    });
    $$("[data-act-edit]").forEach(function (b) {
      b.addEventListener("click", function () {
        var l = A.getActions(), a = l.filter(function (x) { return x.id === b.getAttribute("data-act-edit"); })[0];
        A.openModal('<h2>Edit action</h2><form id="ae-form"><div class="field"><label for="ae-t">Action</label><textarea id="ae-t" required>' + esc(a.title) + '</textarea></div><div class="field-row"><div class="field"><label for="ae-s">Severity</label><select id="ae-s">' + ["Low", "Medium", "High", "Critical"].map(function (s) { return "<option" + (a.sev === s ? " selected" : "") + ">" + s + "</option>"; }).join("") +
          '</select></div><div class="field"><label for="ae-d">Due date</label><input id="ae-d" type="date" value="' + esc(a.due || "") + '"></div></div><div class="field"><label for="ae-o">Owner</label><input id="ae-o" type="text" value="' + esc(a.owner || "") + '"></div><div class="field"><label for="ae-n">Notes</label><textarea id="ae-n">' + esc(a.note || "") + '</textarea></div><div class="btn-row"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn" data-close>Cancel</button></div></form>', function () {
          $("#ae-form").addEventListener("submit", function (e) {
            e.preventDefault();
            var t = val("#ae-t"); if (!t) { return; }
            a.title = t; a.sev = $("#ae-s").value; a.due = $("#ae-d").value; a.owner = val("#ae-o"); a.note = val("#ae-n");
            A.saveActions(l); A.closeModal(); A.render(); toast("Action updated");
          });
        });
      });
    });
  }

  /* ---------- Investigation tools ---------- */
  var COSTS = [["medical", "Medical treatment and transport"], ["wages", "Sick pay and lost wages"], ["labour", "Replacement or overtime labour"], ["damage", "Equipment and property damage"], ["time", "Investigation and admin time"], ["fines", "Fines, legal and compliance costs"], ["delay", "Project delay costs"], ["insurance", "Insurance excess"], ["other", "Other documented costs"]];
  function ftRoot() { var r = sget("ftree", null); return r && r.c ? r : { t: "", g: "OR", c: [] }; }
  function ftGet(root, path) { var n = root; if (path !== "") { path.split(".").forEach(function (i) { n = n.c[+i]; }); } return n; }
  function ftNode(n, path, depth) {
    var id = "ft-" + (path === "" ? "root" : path.replace(/\./g, "-")), h = '<li><div class="tree-node">';
    if (n.c.length) {
      h += '<label class="small" for="' + id + '-g">Causes below combine with</label><select id="' + id + '-g" data-ft-gate="' + path + '"><option value="OR"' + (n.g === "OR" ? " selected" : "") + ">OR (any one is enough)</option><option value=\"AND\"" + (n.g === "AND" ? " selected" : "") + ">AND (all together)</option></select>";
    }
    h += '<label class="visually-hidden" for="' + id + '">' + (path === "" ? "Top event" : "Cause") + '</label><input id="' + id + '" type="text" data-ft-text="' + path + '" maxlength="140" placeholder="' + (path === "" ? "Top event, e.g. Worker fell from scaffold" : "Cause, e.g. Guardrail removed") + '" value="' + esc(n.t) + '">' +
      '<div class="btn-row no-print">' + (depth < 5 ? '<button type="button" class="btn btn-sm" data-ft-add="' + path + '">+ Cause</button>' : "") + (path !== "" ? '<button type="button" class="btn btn-sm btn-ghost" data-ft-del="' + path + '">Delete</button>' : "") + "</div></div>";
    if (n.c.length) { h += "<ul>" + n.c.map(function (c, i) { return ftNode(c, path === "" ? String(i) : path + "." + i, depth + 1); }).join("") + "</ul>"; }
    return h + "</li>";
  }
  function ftText(n, ind) {
    var s = ind + (ind ? "- " : "TOP EVENT: ") + (n.t || "(blank)") + (n.c.length ? "  [" + n.g + "]" : "") + "\n";
    n.c.forEach(function (c) { s += ftText(c, ind + "  "); });
    return s;
  }
  function investigationView(tab) {
    tab = tab || "fishbone";
    var h = U.back("#/manage", "Manage") + pageHead("Investigation tools", "Work from the facts to root causes, then write it up.") +
      U.chips([["fishbone", "Fishbone"], ["tree", "Fault tree"], ["cost", "Cost estimate"], ["report", "Report"]], tab, "data-itab", "Investigation tools");
    if (tab === "fishbone") {
      var fb = sget("fishbone", { problem: "", cats: {} });
      return h + '<div class="card"><div class="field"><label for="fb-p">Problem (the effect)</label><input id="fb-p" type="text" maxlength="160" value="' + esc(fb.problem) + '" placeholder="e.g. Hot work fire in store"></div></div>' +
        '<div class="fish">' + U.FISH.map(function (c) {
          var items = (fb.cats && fb.cats[c[0]]) || [];
          return '<div class="card"><h3>' + esc(c[1]) + "</h3>" + (items.length ? "<ul>" + items.map(function (x, i) { return "<li>" + esc(x) + ' <button type="button" class="btn btn-sm btn-ghost no-print" data-fb-del="' + c[0] + "," + i + '" aria-label="Remove ' + esc(x) + '">Remove</button></li>'; }).join("") + "</ul>" : '<p class="small muted">No causes yet.</p>') +
            '<div class="field-row no-print"><div class="field"><label class="visually-hidden" for="fb-' + c[0] + '">Add cause to ' + esc(c[1]) + '</label><input id="fb-' + c[0] + '" type="text" maxlength="120" placeholder="Add a cause" data-fb-in="' + c[0] + '"></div><button type="button" class="btn btn-sm" data-fb-add="' + c[0] + '">Add</button></div></div>';
        }).join("") + "</div>" +
        '<div class="btn-row no-print"><button type="button" class="btn" id="fb-copy">Copy as text</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn btn-danger" id="fb-clear">Clear</button></div>' +
        '<p class="small muted">Ask "why" for each cause, then take the deepest ones into the 5-Whys on the Incidents page and the investigation report.</p>';
    }
    if (tab === "tree") {
      var root = ftRoot();
      return h + '<div class="callout"><strong>How to use</strong>Start with the top event. Add the causes that could lead to it. <strong>OR</strong> means any one cause is enough. <strong>AND</strong> means all of them must happen together. Keep going until you reach causes you can act on.</div>' +
        '<div class="card"><ul class="tree">' + ftNode(root, "", 0) + '</ul></div><div class="btn-row no-print"><button type="button" class="btn" id="ft-copy">Copy as text</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn btn-danger" id="ft-clear">Clear</button></div>';
    }
    if (tab === "cost") {
      var cv = sget("invcost", { vals: {}, ref: "" }), tot = 0;
      COSTS.forEach(function (c) { tot += U.num(cv.vals[c[0]]); });
      return h + '<div class="card"><h2>Incident cost estimate (AED)</h2><form id="cost-form" novalidate><div class="field"><label for="co-ref">Incident reference</label><input id="co-ref" type="text" maxlength="80" value="' + esc(cv.ref) + '"></div>' +
        COSTS.map(function (c) { return '<div class="field"><label for="co-' + c[0] + '">' + esc(c[1]) + '</label><input id="co-' + c[0] + '" type="number" inputmode="decimal" min="0" step="any" data-co="' + c[0] + '" value="' + (cv.vals[c[0]] != null ? esc(cv.vals[c[0]]) : "") + '"></div>'; }).join("") +
        '</form><div class="result-box" aria-live="polite"><div class="small">Total documented cost</div><div class="result-big" id="co-total">AED ' + tot.toLocaleString("en-US", { maximumFractionDigits: 2 }) + "</div></div>" +
        '<div class="btn-row no-print"><button type="button" class="btn" id="co-copy">Copy summary</button><button type="button" class="btn" data-print>Print</button><button type="button" class="btn btn-danger" id="co-clear">Clear</button></div></div>' +
        '<div class="callout warn"><strong>Documented costs only</strong>Enter amounts you can support with invoices, payroll or quotes. Indirect costs vary widely between incidents, so this tool does not apply a multiplier.</div>';
    }
    var fw = sget("fivewhy", { problem: "", w: ["", "", "", "", ""], root: "" }), fbk = sget("fishbone", { problem: "", cats: {} }), t = ftRoot(), cnt = 0;
    U.FISH.forEach(function (c) { cnt += ((fbk.cats && fbk.cats[c[0]]) || []).length; });
    return h + '<div class="card"><h2>Write the investigation report</h2><p>The report template pulls in what you have already recorded on this site.</p><ul>' +
      "<li>5-Whys: " + (fw.root || fw.w[0] ? '<span class="badge success">Started</span>' : '<span class="badge neutral">Empty</span> <a href="#/incident">Open Incidents</a>') + "</li>" +
      "<li>Fishbone: " + (cnt ? '<span class="badge success">' + cnt + " causes</span>" : '<span class="badge neutral">Empty</span>') + "</li>" +
      "<li>Fault tree: " + (t.t || t.c.length ? '<span class="badge success">Started</span>' : '<span class="badge neutral">Empty</span>') + "</li></ul>" +
      '<div class="btn-row"><a class="btn btn-primary" href="#/manage/templates/investigation">Open the investigation report</a></div></div>';
  }
  function bindInvestigation(tab) {
    tab = tab || "fishbone";
    $$("[data-itab]").forEach(function (b) { b.addEventListener("click", function () { location.hash = "#/manage/investigation/" + b.getAttribute("data-itab"); }); });
    if (tab === "fishbone") {
      var fb = sget("fishbone", { problem: "", cats: {} });
      if (!fb.cats) { fb.cats = {}; }
      on("#fb-p", "input", function () { fb.problem = $("#fb-p").value; sset("fishbone", fb); });
      function add(k) {
        var inp = $('[data-fb-in="' + k + '"]'), v = inp.value.trim();
        if (!v) { return; }
        (fb.cats[k] = fb.cats[k] || []).push(v); sset("fishbone", fb); A.render();
        var n = $('[data-fb-in="' + k + '"]'); if (n) { n.focus(); }
      }
      $$("[data-fb-add]").forEach(function (b) { b.addEventListener("click", function () { add(b.getAttribute("data-fb-add")); }); });
      $$("[data-fb-in]").forEach(function (i) { i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); add(i.getAttribute("data-fb-in")); } }); });
      $$("[data-fb-del]").forEach(function (b) { b.addEventListener("click", function () { var p = b.getAttribute("data-fb-del").split(","); fb.cats[p[0]].splice(+p[1], 1); sset("fishbone", fb); A.render(); }); });
      on("#fb-copy", "click", function () { A.copyText("FISHBONE (CAUSE AND EFFECT)\nProblem: " + fb.problem + "\n" + (U.FISH.map(function (c) { var a = fb.cats[c[0]] || []; return a.length ? c[1] + ":\n  - " + a.join("\n  - ") : ""; }).filter(Boolean).join("\n")), "Fishbone copied"); });
      on("#fb-clear", "click", function () { confirmDlg("Clear the fishbone?", "The problem and all causes are removed.", "Clear", function () { sdel("fishbone"); A.render(); }); });
    }
    if (tab === "tree") {
      var root = ftRoot();
      function save() { sset("ftree", root); }
      $$("[data-ft-text]").forEach(function (i) { i.addEventListener("input", function () { ftGet(root, i.getAttribute("data-ft-text")).t = i.value; save(); }); });
      $$("[data-ft-gate]").forEach(function (s) { s.addEventListener("change", function () { ftGet(root, s.getAttribute("data-ft-gate")).g = s.value; save(); }); });
      $$("[data-ft-add]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = b.getAttribute("data-ft-add"), n = ftGet(root, p);
          n.c.push({ t: "", g: "OR", c: [] }); save(); A.render();
          var np = p === "" ? String(n.c.length - 1) : p + "." + (n.c.length - 1), el = $("#ft-" + np.replace(/\./g, "-")); if (el) { el.focus(); }
        });
      });
      $$("[data-ft-del]").forEach(function (b) {
        b.addEventListener("click", function () {
          var p = b.getAttribute("data-ft-del").split("."), idx = +p.pop(), par = ftGet(root, p.join("."));
          par.c.splice(idx, 1); save(); A.render();
        });
      });
      on("#ft-copy", "click", function () { A.copyText(ftText(root, ""), "Fault tree copied"); });
      on("#ft-clear", "click", function () { confirmDlg("Clear the fault tree?", "All causes are removed.", "Clear", function () { sdel("ftree"); A.render(); }); });
    }
    if (tab === "cost") {
      var cv = sget("invcost", { vals: {}, ref: "" });
      function tot() { var t = 0; COSTS.forEach(function (c) { t += U.num(cv.vals[c[0]]); }); return t; }
      on("#co-ref", "input", function () { cv.ref = $("#co-ref").value; sset("invcost", cv); });
      $$("[data-co]").forEach(function (i) {
        i.addEventListener("input", function () {
          cv.vals[i.getAttribute("data-co")] = i.value === "" ? null : U.num(i.value); sset("invcost", cv);
          $("#co-total").textContent = "AED " + tot().toLocaleString("en-US", { maximumFractionDigits: 2 });
        });
      });
      on("#co-copy", "click", function () {
        A.copyText("INCIDENT COST ESTIMATE (AED)\nSite: " + A.siteName() + "\nReference: " + (cv.ref || "-") + "\n" + COSTS.map(function (c) { return c[1] + ": " + (U.num(cv.vals[c[0]]) || 0); }).join("\n") + "\nTOTAL: " + tot(), "Cost summary copied");
      });
      on("#co-clear", "click", function () { confirmDlg("Clear the estimate?", "All amounts are removed.", "Clear", function () { sdel("invcost"); A.render(); }); });
    }
  }

  /* ---------- Site induction pack ---------- */
  var ILANG = [["en", "English"], ["ar", "العربية"], ["hi", "हिन्दी"], ["ur", "اردو"]];
  function inductionView() {
    var rtl = IL === "ar" || IL === "ur", log = sget("inductions", []).slice().reverse().slice(0, 8), rows = "";
    for (var i = 0; i < 15; i++) { rows += "<tr><td>" + (i + 1) + "</td><td></td><td></td><td></td><td></td></tr>"; }
    return U.back("#/manage", "Manage") + pageHead("Site induction pack", "Core Dubai site rules in four languages, with a sign-in sheet. Have the wording checked by a fluent speaker before formal use.") +
      '<div class="chips no-print" role="group" aria-label="Language">' + ILANG.map(function (l) { return '<button type="button" class="chip" lang="' + l[0] + '" aria-pressed="' + (IL === l[0]) + '" data-ilang="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div>" +
      '<div class="card"><h2>Site rules</h2><ol class="lang-list' + (rtl ? " rtl" : "") + '" lang="' + IL + '"' + (rtl ? ' dir="rtl"' : "") + ">" + X.induction.rules.map(function (r) {
        return "<li>" + esc(r[IL] || r.en) + (IL !== "en" ? '<br><span class="small muted" lang="en" dir="ltr">' + esc(r.en) + "</span>" : "") + "</li>";
      }).join("") + "</ol></div>" +
      '<details class="acc"><summary><span class="acc-title">Topics to cover in the induction</span></summary><div class="acc-body"><ol>' + X.induction.topics.map(A.li).join("") + "</ol></div></details>" +
      '<div class="card no-print"><h2>Record an induction session</h2><form id="ind-form" novalidate><div class="field-row"><div class="field"><label for="in-d">Date</label><input id="in-d" type="date" value="' + today() + '"></div><div class="field"><label for="in-n">Attendees</label><input id="in-n" type="number" inputmode="numeric" min="1" value="10"></div></div>' +
      '<div class="field-row"><div class="field"><label for="in-by">Delivered by</label><input id="in-by" type="text" autocomplete="name"></div><div class="field"><label for="in-co">Company / trade</label><input id="in-co" type="text"></div></div>' +
      '<div class="field"><label for="in-l">Languages used</label><input id="in-l" type="text" placeholder="e.g. English, Hindi" value="' + esc(ILANG.filter(function (l) { return l[0] === IL; })[0][1]) + '"></div>' + A.signHtml("ind") + '<button type="submit" class="btn btn-primary">Save session</button></form>' +
      '<div class="section-title"><h3>Recent sessions</h3></div>' + (log.length ? log.map(function (e) { return '<div class="log-entry"><header><strong>' + esc(e.date) + "</strong><span>" + esc(e.n) + " attendees</span></header><div class=\"small\">" + esc(e.co || "-") + " &middot; by " + esc(e.by || "n/a") + " &middot; " + esc(e.lang || "") + "</div>" + A.signedHtml(e.sigs) + "</div>"; }).join("") : '<div class="empty">No sessions recorded yet.</div>') + "</div>" +
      '<div class="btn-row no-print"><button type="button" class="btn btn-primary" data-print>Print rules and sign-in sheet</button></div>' +
      '<div class="print-only"><h2>Induction sign-in sheet - ' + esc(A.siteName()) + '</h2><p>Date: ____________ Delivered by: ____________________ Language(s): ____________</p><table><thead><tr><th>#</th><th>Name</th><th>Company</th><th>Badge / ID no.</th><th>Signature</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }
  function bindInduction() {
    $$("[data-ilang]").forEach(function (b) { b.addEventListener("click", function () { IL = b.getAttribute("data-ilang"); A.render(); }); });
    on("#ind-form", "submit", function (e) {
      e.preventDefault();
      var n = parseInt($("#in-n").value, 10);
      if (isNaN(n) || n < 1) { toast("Enter the number of attendees", true); return; }
      var l = sget("inductions", []); l.push({ id: U.uid("i"), date: $("#in-d").value || today(), n: n, by: val("#in-by"), co: val("#in-co"), lang: val("#in-l"), sigs: A.signTake("ind") });
      sset("inductions", l); toast("Session saved"); A.render();
    });
  }

  /* ---------- Export and backup ---------- */
  function cell(v) {
    var s = v == null ? "" : String(v);
    if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) { s = "'" + s; }
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function csv(head, rows) { return "\ufeff" + [head].concat(rows).map(function (r) { return r.map(cell).join(","); }).join("\r\n") + "\r\n"; }
  var SETS = [
    ["nearmiss", "Near misses", function () { return csv(["Date", "Location", "Description", "Action", "Logged"], sget("nearmiss", []).map(function (e) { return [e.date, e.loc, e.desc, e.act, e.at]; })); }],
    ["actions", "Action register", function () { return csv(["Title", "Severity", "Status", "Owner", "Due", "Opened", "Closed", "Source", "Notes"], A.getActions().map(function (a) { return [a.title, a.sev, a.status, a.owner, a.due, a.opened, a.closed, a.src, a.note]; })); }],
    ["documents", "Documents and expiry", function () { return csv(["Document", "Category", "Holder", "Expiry", "Status"], sget("docs", []).map(function (d) { return [d.name, d.cat, d.holder, d.exp, U.docStatus(d).label.replace(/^[^A-Za-z0-9]+/, "")]; })); }],
    ["kpi", "KPI by month", function () {
      var all = sget("kpi", {}), base = A.sget("kpibase", 1000000);
      return csv(["Month", "Hours", "LTI", "TRI", "Days lost", "Fatalities", "First aid", "LTIFR", "TRIR", "Severity rate", "Basis (hours)"], Object.keys(all).sort().map(function (m) {
        var d = all[m], r = U.rates(d, base) || {}; return [m, d.hrs, d.lti, d.tri, d.lost, d.fat, d.fac, r.ltifr != null ? U.fmt(r.ltifr) : "", r.trir != null ? U.fmt(r.trir) : "", r.sev != null ? U.fmt(r.sev) : "", base];
      }));
    }],
    ["toolbox", "Toolbox talk log", function () {
      return csv(["Date", "Talk", "Attendees", "Delivered by", "Notes"], sget("tbtlog", []).map(function (e) { var t = D.tbt.filter(function (x) { return x.id === e.id; })[0]; return [e.date, t ? t.title : e.id, e.n, e.by, e.note]; }));
    }],
    ["contractors", "Contractor reviews", function () {
      var rows = [];
      sget("contractors", []).forEach(function (c) { (c.reviews || []).forEach(function (r) { rows.push([c.name, c.trade, r.date, U.fmt(r.avg, 1)].concat(CRIT.map(function (k) { return r.scores[k.k]; })).concat([r.note])); }); });
      return csv(["Contractor", "Trade", "Review date", "Average"].concat(CRIT.map(function (k) { return k.label; })).concat(["Notes"]), rows);
    }],
    ["inductions", "Induction sessions", function () { return csv(["Date", "Attendees", "Delivered by", "Company", "Languages"], sget("inductions", []).map(function (e) { return [e.date, e.n, e.by, e.co, e.lang]; })); }],
    ["checklists", "Checklist status (current period)", function () {
      return csv(["Checklist", "Frequency", "Period key", "Items", "Passed", "Defects"], D.checklists.map(function (c) { var st = A.checkState(c, today()), f = (sget("flags", {})[st.key] || []).length; return [c.title, c.freq, st.key.split("|")[1], c.items.length, st.done.length, f]; }));
    }]
  ];
  function exportView() {
    var s = U.siteStats(A.siteId()), m = U.thisMonth(), d = sget("kpi", {})[m], base = A.sget("kpibase", 1000000), r = d ? U.rates(d, base) : null;
    return U.back("#/manage", "Manage") + pageHead("Export and backup", "Take your records out as spreadsheets, PDF or a backup file. Everything is for " + A.siteName() + " unless stated.") +
      '<div class="card"><h2>Spreadsheets (CSV)</h2><p class="small muted">Open in Excel or Google Sheets. Files use UTF-8 so Arabic text displays correctly.</p><div class="btn-row">' + SETS.map(function (x) { return '<button type="button" class="btn btn-sm" data-csv="' + x[0] + '">' + esc(x[1]) + "</button>"; }).join("") + "</div></div>" +
      '<div class="card"><h2>PDF summary</h2><p class="small muted">Choose Print, then Save as PDF in your browser or device print dialog.</p><button type="button" class="btn btn-primary no-print" data-print>Print site status summary</button></div>' +
      '<div class="card" id="summary"><h2>Site status summary: ' + esc(A.siteName()) + '</h2><p class="small muted">' + esc(today()) + '</p><table><tbody><tr><th scope="row">Daily readiness today</th><td>' + s.ready + "%</td></tr>" +
      '<tr><th scope="row">KPIs ' + esc(U.monthLabel(m)) + "</th><td>" + (r ? "LTIFR " + U.fmt(r.ltifr) + ", TRIR " + U.fmt(r.trir) + ", Severity " + U.fmt(r.sev) + " (per " + base.toLocaleString("en-US") + " hours)" : "No hours entered") + "</td></tr>" +
      '<tr><th scope="row">Actions</th><td>' + s.open + " open, " + s.overdue + " overdue; closed on time " + (s.ontime == null ? "n/a" : s.ontime + "%") + "</td></tr>" +
      '<tr><th scope="row">Documents</th><td>' + s.exp + " expired, " + s.soon + " due within 30 days</td></tr>" +
      '<tr><th scope="row">Near misses this month</th><td>' + s.nm + '</td></tr><tr><th scope="row">Toolbox talks this month</th><td>' + s.tbt + "</td></tr></tbody></table></div>" +
      '<div class="card no-print"><h2>Backup and restore</h2><p class="small">The backup file holds all sites, checklists, logs, registers and settings from this device. <strong>Photos are not included</strong> and must be exported separately by saving them from your device.</p>' +
      '<div class="btn-row"><button type="button" class="btn" id="bk-save">Download backup (.json)</button><button type="button" class="btn" id="bk-load">Restore from backup&hellip;</button></div><input type="file" id="bk-file" accept=".json,application/json" class="visually-hidden" tabindex="-1" aria-hidden="true"></div>';
  }
  function bindExport() {
    $$("[data-csv]").forEach(function (b) {
      b.addEventListener("click", function () {
        var set = SETS.filter(function (x) { return x[0] === b.getAttribute("data-csv"); })[0];
        A.download("hse-" + nameOf(A.siteName()) + "-" + set[0] + "-" + today() + ".csv", set[2](), "text/csv;charset=utf-8");
      });
    });
    on("#bk-save", "click", function () {
      var data = {};
      try { Object.keys(localStorage).filter(function (k) { return k.indexOf("hse.") === 0; }).forEach(function (k) { data[k] = localStorage.getItem(k); }); } catch (e) {}
      A.download("dubai-hse-guide-backup-" + today() + ".json", JSON.stringify({ app: "dubai-hse-guide", version: 1, exported: new Date().toISOString(), data: data }), "application/json");
    });
    on("#bk-load", "click", function () { $("#bk-file").click(); });
    on("#bk-file", "change", function () {
      var f = $("#bk-file").files[0]; if (!f) { return; }
      if (f.size > 8 * 1024 * 1024) { toast("That file is too large to be a backup", true); return; }
      var fr = new FileReader();
      fr.onload = function () {
        var o;
        try { o = JSON.parse(fr.result); } catch (e) { toast("That is not a valid backup file", true); return; }
        var keys = o && o.app === "dubai-hse-guide" && o.data && typeof o.data === "object" ? Object.keys(o.data) : null;
        if (!keys || keys.some(function (k) { return k.indexOf("hse.") !== 0 || typeof o.data[k] !== "string"; })) { toast("That is not a Dubai HSE Guide backup", true); return; }
        confirmDlg("Restore this backup?", "This replaces everything on this device with the backup (" + keys.length + " items from " + String(o.exported || "unknown date").slice(0, 10) + "). Photos on this device are kept.", "Replace and restore", function () {
          try {
            Object.keys(localStorage).filter(function (k) { return k.indexOf("hse.") === 0; }).forEach(function (k) { localStorage.removeItem(k); });
            keys.forEach(function (k) { localStorage.setItem(k, o.data[k]); });
          } catch (e) { toast("Restore failed: storage is full or blocked", true); return; }
          toast("Backup restored"); setTimeout(function () { location.reload(); }, 600);
        });
      };
      fr.readAsText(f);
    });
  }

  /* ---------- Router ---------- */
  A.views.manage = function (param) {
    var p = (param || "").split("/");
    switch (p[0]) {
      case "": return hub();
      case "kpi": return kpiView();
      case "sites": return sitesView();
      case "contractors": return contractorsView(p[1]);
      case "docs": return docsView();
      case "actions": return actionsView();
      case "investigation": return investigationView(p[1]);
      case "templates": return U.templatesView("manage", X.mgmtTemplates, p[1], "Management documents", [["Plans", X.mgmtTemplates.filter(function (t) { return t.id === "hseplan" || t.id === "erp"; })], ["Reports", X.mgmtTemplates.filter(function (t) { return t.id !== "hseplan" && t.id !== "erp"; })]]);
      case "induction": return inductionView();
      case "export": return exportView();
      default: return A.notFound();
    }
  };
  A.bind("manage", function (pr) {
    var p = (pr.param || "").split("/");
    bindTips();
    switch (p[0]) {
      case "kpi": bindKpi(); break;
      case "sites": bindSites(); break;
      case "contractors": bindContractors(p[1]); break;
      case "docs": bindDocs(); break;
      case "actions": bindActions(); break;
      case "investigation": bindInvestigation(p[1]); break;
      case "templates": if (p[1]) { U.tplBinder("manage", X.mgmtTemplates, p[1]); } break;
      case "induction": bindInduction(); break;
      case "export": bindExport(); break;
    }
  });
};
