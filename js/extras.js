/* Learn area, report templates, role-based Home content and shared helpers.
   Loaded before app.js; app.js calls window.HSE_EXT(api) once, before the first render. */
window.HSE_EXT = function (A) {
  "use strict";

  var X = window.HSE_X, D = window.HSE_DATA;
  if (!X || !D) { return; }
  var $ = A.$, $$ = A.$$, esc = A.esc, today = A.today, toast = A.toast, pageHead = A.pageHead, li = A.li;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var U = {};

  /* ---------- Shared helpers (also used by manage.js) ---------- */
  U.num = function (v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; };
  U.fmt = function (n, d) { return isFinite(n) ? Number(n).toFixed(d == null ? 2 : d) : "-"; };
  U.thisMonth = function () { return today().slice(0, 7); };
  U.monthsBack = function (n, from) {
    var d = from ? new Date(+from.slice(0, 4), +from.slice(5, 7) - 1, 1) : new Date();
    d.setDate(1);
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push(d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1));
      d.setMonth(d.getMonth() - 1);
    }
    return out;
  };
  U.monthLabel = function (m) { var p = String(m).split("-"); return (MONTHS[+p[1] - 1] || "?") + " " + p[0]; };
  U.uid = function (p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); };
  U.daysUntil = function (s) {
    if (!s) { return NaN; }
    var a = new Date(s + "T00:00:00"), b = new Date(today() + "T00:00:00");
    return Math.round((a - b) / 86400000);
  };
  U.back = function (href, label) { return '<p class="no-print"><a href="' + href + '">&larr; ' + esc(label) + "</a></p>"; };
  U.hub = function (href, title, sub, badge) {
    return '<a class="card card-link" href="#/' + href + '"><h3>' + esc(title) + (badge ? ' <span class="badge ' + (badge.tone || "info") + '">' + esc(badge.text) + "</span>" : "") +
      '</h3><p class="small muted" style="margin:0">' + esc(sub) + "</p></a>";
  };
  U.chips = function (items, cur, attr, label) {
    return '<div class="chips no-print" role="tablist" aria-label="' + esc(label) + '">' + items.map(function (t) {
      return '<button type="button" role="tab" class="chip" aria-selected="' + (t[0] === cur) + '" ' + attr + '="' + esc(t[0]) + '">' + esc(t[1]) + "</button>";
    }).join("") + "</div>";
  };
  U.stat = function (v, l, tone) {
    return '<div class="stat' + (tone ? " tone-" + tone : "") + '"><div class="v">' + v + '</div><div class="l">' + esc(l) + "</div></div>";
  };
  U.progress = function (pct, label) {
    return '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(label) + '"><div style="width:' + pct + '%"></div></div>';
  };
  U.rates = function (d, base) {
    var hrs = Number(d && d.hrs) || 0;
    if (hrs <= 0) { return null; }
    return { ltifr: (Number(d.lti) || 0) * base / hrs, trir: (Number(d.tri) || 0) * base / hrs, sev: (Number(d.lost) || 0) * base / hrs };
  };
  U.nearMissCount = function (id, m) {
    return A.sgetFor(id, "nearmiss", []).filter(function (e) { return String(e.date).slice(0, 7) === m; }).length;
  };
  U.tbtCount = function (id, m) {
    return A.sgetFor(id, "tbtlog", []).filter(function (e) { return String(e.date).slice(0, 7) === m; }).length;
  };
  U.onTimePct = function (acts) {
    var c = acts.filter(function (a) { return a.status === "Closed" && a.due && a.closed; });
    if (!c.length) { return null; }
    return Math.round(c.filter(function (a) { return a.closed <= a.due; }).length * 100 / c.length);
  };
  U.docStatus = function (d) {
    var n = U.daysUntil(d.exp);
    if (!isFinite(n)) { return { cls: "neutral", label: "No expiry date", n: NaN, key: "valid" }; }
    if (n < 0) { return { cls: "danger", label: "⛔ Expired " + (-n) + " day" + (n === -1 ? "" : "s") + " ago", n: n, key: "expired" }; }
    if (n <= 30) { return { cls: "warning", label: "⚠ Due in " + n + " day" + (n === 1 ? "" : "s"), n: n, key: "soon" }; }
    return { cls: "success", label: "✔ Valid (" + n + " days)", n: n, key: "valid" };
  };
  U.siteStats = function (id) {
    var t = today(), m = U.thisMonth();
    var acts = A.sgetFor(id, "actions", []);
    var open = acts.filter(function (a) { return a.status !== "Closed"; });
    var overdue = open.filter(function (a) { return a.due && a.due < t; });
    var exp = 0, soon = 0;
    A.sgetFor(id, "docs", []).forEach(function (d) {
      var s = U.docStatus(d);
      if (s.key === "expired") { exp++; } else if (s.key === "soon") { soon++; }
    });
    return {
      open: open.length, overdue: overdue.length, exp: exp, soon: soon, actions: acts,
      nm: U.nearMissCount(id, m), tbt: U.tbtCount(id, m), ready: A.readiness(id).pct, ontime: U.onTimePct(acts)
    };
  };
  U.siteTable = function () {
    var cur = A.siteId();
    return '<div class="section-title"><h2>All sites</h2></div><div class="card"><div class="table-wrap"><table class="nowrap"><thead><tr><th>Site</th><th>Ready</th><th>Open</th><th>Overdue</th><th>Docs</th><th>NM</th></tr></thead><tbody>' +
      A.getSites().map(function (s) {
        var x = U.siteStats(s.id);
        return '<tr><td><button type="button" class="btn btn-sm" data-site-go="' + esc(s.id) + '">' + esc(s.name) + (s.id === cur ? " (current)" : "") + "</button></td><td>" + x.ready + "%</td><td>" + x.open + "</td><td>" +
          (x.overdue ? '<span class="badge danger">' + x.overdue + "</span>" : "0") + "</td><td>" + (x.exp + x.soon) + "</td><td>" + x.nm + "</td></tr>";
      }).join("") + '</tbody></table></div><p class="small muted" style="margin:8px 0 0">Ready = today\'s daily checklists. Docs = expired or due within 30 days. NM = near misses this month.</p></div>';
  };

  /* ---------- Learn: first 90 days ---------- */
  function first90State() {
    var s = A.store.get("first90", null);
    return s && typeof s === "object" ? { start: s.start || "", done: s.done || {} } : { start: "", done: {} };
  }
  function first90Progress() {
    var st = first90State(), total = 0, done = 0, next = null;
    X.first90.forEach(function (ph) {
      ph.tasks.forEach(function (t, i) {
        total++;
        if (st.done[ph.id + ":" + i]) { done++; } else if (!next) { next = { ph: ph, t: t }; }
      });
    });
    return { total: total, done: done, pct: total ? Math.round(done * 100 / total) : 0, next: next, start: st.start };
  }
  function currentPhase(start) {
    var day = 1 - U.daysUntil(start);
    if (!isFinite(day)) { return null; }
    if (day < 1) { return { day: day, id: null, hint: "Starts in " + (1 - day) + " day" + (1 - day === 1 ? "" : "s") + "." }; }
    var id = day <= 7 ? "w1" : day <= 28 ? "w24" : day <= 60 ? "m2" : "m3";
    return { day: day, id: id, hint: "Day " + day + (day > 90 ? " (past the first 90 days)." : " of 90.") };
  }
  function first90View() {
    var st = first90State(), p = first90Progress(), cp = st.start ? currentPhase(st.start) : null;
    var h = U.back("#/learn", "Learn") + pageHead("First 90 days", "Tick tasks as you complete them. Progress stays on this device.") +
      '<div class="card"><div class="field"><label for="f90-start">Your start date (optional)</label><input id="f90-start" type="date" value="' + esc(st.start) + '"></div>' +
      (cp ? '<p class="small"><strong>' + esc(cp.hint) + "</strong></p>" : "") +
      U.progress(p.pct, "First 90 days progress") + '<p class="small" style="margin:8px 0 0">' + p.done + " of " + p.total + " tasks done (" + p.pct + "%)</p></div>";
    X.first90.forEach(function (ph) {
      var done = 0;
      ph.tasks.forEach(function (t, i) { if (st.done[ph.id + ":" + i]) { done++; } });
      h += '<div class="card"><h2>' + esc(ph.title) + (cp && cp.id === ph.id ? ' <span class="badge info">Current phase</span>' : "") + '</h2><p class="small muted">' + done + " of " + ph.tasks.length + " done</p>" +
        ph.tasks.map(function (t, i) {
          var k = ph.id + ":" + i, on = !!st.done[k];
          return '<label class="check-item' + (on ? " done" : "") + '"><input type="checkbox" data-f90="' + k + '" id="f90-' + ph.id + "-" + i + '"' + (on ? " checked" : "") + "><span>" + esc(t) + "</span></label>";
        }).join("") + "</div>";
    });
    return h;
  }

  /* ---------- Learn: glossary ---------- */
  function glossaryView() {
    return U.back("#/learn", "Learn") + pageHead("Glossary", X.glossary.length + " terms in plain language.") +
      '<div class="btn-row no-print">' + A.markBtn("learn/glossary") + "</div>" +
      '<div class="field no-print"><label for="gl-q" class="visually-hidden">Filter terms</label><input id="gl-q" type="search" placeholder="Filter terms, e.g. PTW" autocomplete="off"></div>' +
      '<dl class="card gloss-list" id="gl-list">' + X.glossary.map(function (g) {
        return '<div class="gloss" data-k="' + esc((g.t + " " + g.d).toLowerCase()) + '"><dt>' + esc(g.t) + "</dt><dd>" + esc(g.d) + "</dd></div>";
      }).join("") + '</dl><p class="empty" id="gl-empty" hidden>No matching terms.</p>';
  }

  /* ---------- Learn: authority ---------- */
  function authorityView() {
    return U.back("#/learn", "Learn") + pageHead("Authority and escalation", "What you can do, who to tell, and how to write it down.") +
      X.authority.map(function (a, i) {
        return '<details class="acc"' + (i === 0 ? " open" : "") + '><summary><span class="acc-title">' + esc(a.title) + '</span></summary><div class="acc-body"><ul>' + a.points.map(li).join("") + "</ul></div></details>";
      }).join("") + '<div class="callout warn"><strong>Check your own documents</strong>Your authority and duties are set by your employment terms, your company HSE plan and the law. Confirm them with your manager.</div>';
  }

  /* ---------- Learn: quizzes ---------- */
  var QS = { id: null, i: 0, picked: -1, score: 0, done: false };
  function quizList() {
    QS = { id: null, i: 0, picked: -1, score: 0, done: false };
    var best = A.store.get("quizbest", {});
    return U.back("#/learn", "Learn") + pageHead("Practice quizzes", "Short multiple-choice sets. Answers and reasons show straight away.") +
      '<div class="card list-card">' + X.quizzes.map(function (q) {
        var b = best[q.id];
        return '<a class="row-link" href="#/learn/quiz/' + q.id + '"><span class="grow"><strong>' + esc(q.title) + '</strong><br><span class="small muted">' + esc(q.intro) + " " + q.qs.length + ' questions</span></span>' +
          (b != null ? '<span class="badge ' + (b >= q.qs.length * 0.8 ? "success" : "warning") + '">Best ' + b + "/" + q.qs.length + "</span>" : '<span class="badge neutral">Not tried</span>') + '<span class="chev" aria-hidden="true">›</span></a>';
      }).join("") + "</div>";
  }
  function quizView(id) {
    if (!id) { return quizList(); }
    var qz = X.quizzes.filter(function (x) { return x.id === id; })[0];
    if (!qz) { return A.notFound(); }
    if (QS.id !== id) { QS = { id: id, i: 0, picked: -1, score: 0, done: false }; }
    var n = qz.qs.length;
    if (QS.done) {
      var pct = Math.round(QS.score * 100 / n);
      return U.back("#/learn/quiz", "All quizzes") + pageHead(qz.title + ": result", "") +
        '<div class="card"><div class="result-big">' + QS.score + " / " + n + '</div><p>' + (pct >= 80 ? "<strong>✔ Well done.</strong> Strong grasp of this topic." : pct >= 50 ? "<strong>◔ Getting there.</strong> Review the explanations and try again." : "<strong>⚠ Needs revision.</strong> Go back over the guide and try again.") + "</p>" +
        '<div class="btn-row"><button type="button" class="btn btn-primary" data-qrestart>Try again</button><a class="btn" href="#/learn/quiz">All quizzes</a><a class="btn" href="#/learn">Back to Learn</a></div></div>';
    }
    var q = qz.qs[QS.i], answered = QS.picked >= 0;
    var h = U.back("#/learn/quiz", "All quizzes") + pageHead(qz.title, "Question " + (QS.i + 1) + " of " + n) + U.progress(Math.round(QS.i * 100 / n), "Quiz progress") +
      '<div class="card" style="margin-top:12px"><h2 id="q-text" style="font-size:1.15rem">' + esc(q.q) + '</h2><div role="group" aria-labelledby="q-text">' +
      q.o.map(function (o, i) {
        var cls = "btn btn-block quiz-opt", mark = "";
        if (answered) {
          if (i === q.a) { cls += " correct"; mark = '<span class="badge success">✔ Correct answer</span>'; }
          else if (i === QS.picked) { cls += " wrong"; mark = '<span class="badge danger">✖ Your answer</span>'; }
        }
        return '<button type="button" class="' + cls + '" data-qopt="' + i + '"' + (answered ? " disabled" : "") + '><span class="qlet">' + "ABCD".charAt(i) + '</span><span class="qtxt">' + esc(o) + "</span>" + mark + "</button>";
      }).join("") + "</div>";
    if (answered) {
      h += '<div class="callout ' + (QS.picked === q.a ? "ok" : "danger") + '" role="status"><strong>' + (QS.picked === q.a ? "✔ Correct" : "✖ Not quite") + "</strong>" + esc(q.e) + "</div>" +
        '<div class="btn-row"><button type="button" class="btn btn-primary" id="q-next">' + (QS.i + 1 < n ? "Next question" : "See result") + "</button></div>";
    }
    return h + "</div>";
  }

  /* ---------- Learn: guided inspection ---------- */
  var IS = { id: null, i: 0 };
  function inspectView(id) {
    if (!id) {
      return U.back("#/learn", "Learn") + pageHead("Guided inspection", "Pick a checklist. You are walked through one item at a time, with prompts for what good looks like.") +
        '<div class="card list-card">' + D.checklists.map(function (c) {
          return '<a class="row-link" href="#/learn/inspect/' + c.id + '"><span class="grow"><strong>' + esc(c.title) + '</strong><br><span class="small muted">' + esc(c.freq) + " - " + c.items.length + ' items</span></span><span class="chev" aria-hidden="true">›</span></a>';
        }).join("") + "</div>";
    }
    var c = D.checklists.filter(function (x) { return x.id === id; })[0];
    if (!c) { return A.notFound(); }
    if (IS.id !== id) { IS = { id: id, i: 0 }; }
    var n = c.items.length, st = A.checkState(c, today()), flags = A.sget("flags", {})[st.key] || [];
    if (IS.i < 0) { IS.i = 0; }
    if (IS.i >= n) {
      var passed = st.done.length, flagged = flags.length, left = Math.max(0, n - passed - flagged);
      return U.back("#/checklists/" + id, "Back to checklist") + pageHead(c.title + ": finished", "") +
        '<div class="card"><div class="stats">' + U.stat(passed, "Passed") + U.stat(flagged, "Defects logged", flagged ? "danger" : "") + U.stat(left, "Not completed") + "</div>" +
        '<div class="btn-row"><a class="btn btn-primary" href="#/checklists/' + id + '">Open checklist</a>' + (flagged ? '<a class="btn" href="#/manage/actions">See action register</a>' : "") +
        '<button type="button" class="btn" data-ins="restart">Restart</button></div></div>';
    }
    var i = IS.i, checked = st.done.indexOf(i) !== -1, isFlag = flags.indexOf(i) !== -1;
    return U.back("#/checklists/" + id, "Back to checklist") + pageHead(c.title, "Item " + (i + 1) + " of " + n) +
      '<div class="sticky-progress" role="status">' + U.progress(Math.round(i * 100 / n), "Inspection progress") + '<p class="sp-text"><strong>' + st.done.length + "/" + n + " checked</strong> &middot; " + flags.length + " defect" + (flags.length === 1 ? "" : "s") + "</p></div>" +
      '<div class="card" style="margin-top:12px"><h2 style="font-size:1.25rem">' + esc(c.items[i]) + "</h2>" +
      (checked ? '<p><span class="badge success">✔ Passed</span></p>' : isFlag ? '<p><span class="badge danger">⚑ Defect logged</span></p>' : "") +
      A.guideHtml(X.guides[c.id], true) + A.photoToolsHtml(A.itemRef(c, i)) +
      '<div class="btn-row"><button type="button" class="btn btn-primary" data-ins="pass">✔ Pass</button><button type="button" class="btn btn-danger" data-ins="fail">✖ Fail: log defect</button><button type="button" class="btn" data-ins="skip">Skip</button></div>' +
      '<div class="btn-row"><button type="button" class="btn btn-sm btn-ghost" data-ins="back"' + (i === 0 ? " disabled" : "") + ">&larr; Previous item</button></div></div>";
  }

  /* ---------- Templates engine (Learn reports and Manage documents) ---------- */
  function autoVal(a, draft) {
    if (!a) { return ""; }
    var id = A.siteId();
    if (a === "site") { return A.siteName(); }
    if (a === "today") { return today(); }
    if (a === "month") { return U.thisMonth(); }
    var m = (draft && draft.month) || U.thisMonth(), base = A.sget("kpibase", 1000000);
    var kd = A.sgetFor(id, "kpi", {})[m] || null, r = kd ? U.rates(kd, base) : null;
    var fw = A.sget("fivewhy", { problem: "", w: ["", "", "", "", ""], root: "" });
    var fb = A.sget("fishbone", { problem: "", cats: {} });
    var s;
    switch (a) {
      case "kpi.hrs": return kd ? String(kd.hrs) : "";
      case "kpi.lti": return kd ? String(kd.lti) : "";
      case "kpi.tri": return kd ? String(kd.tri) : "";
      case "kpi.lost": return kd ? String(kd.lost) : "";
      case "kpi.nm": return String(U.nearMissCount(id, m));
      case "kpi.rates": return r ? "LTIFR " + U.fmt(r.ltifr) + ", TRIR " + U.fmt(r.trir) + ", Severity " + U.fmt(r.sev) + " (per " + base.toLocaleString("en-US") + " hours)" : "";
      case "actions.sum":
        s = U.siteStats(id);
        return s.open + " open, " + s.overdue + " overdue. Closed on time: " + (s.ontime == null ? "n/a" : s.ontime + "%");
      case "docs.sum": s = U.siteStats(id); return s.exp + " expired, " + s.soon + " due within 30 days";
      case "tbt.count": return String(U.tbtCount(id, m));
      case "inv.immediate": return [fw.w[0], fw.w[1]].filter(Boolean).map(function (x, i) { return "Why " + (i + 1) + ": " + x; }).join("\n");
      case "inv.root": return fw.root || fw.w[4] || "";
      case "inv.fish":
        return fishLines(fb);
      default: return "";
    }
  }
  var FISH = [["people", "People"], ["method", "Method and procedure"], ["plant", "Plant and equipment"], ["material", "Materials"], ["environment", "Environment"], ["management", "Management and systems"]];
  U.FISH = FISH;
  function fishLines(fb) {
    return FISH.map(function (c) {
      var a = (fb.cats && fb.cats[c[0]]) || [];
      return a.length ? c[1] + ": " + a.join("; ") : "";
    }).filter(Boolean).join("\n");
  }
  function tplValue(f, draft) { return draft[f.k] !== undefined ? draft[f.k] : autoVal(f.auto, draft); }
  function tplText(t, draft) {
    var vals = {};
    t.fields.forEach(function (f) { vals[f.k] = tplValue(f, draft); });
    return t.body.replace(/\{\{(\w+)\}\}/g, function (all, k) { var v = vals[k]; return v == null || String(v).trim() === "" ? "________" : v; });
  }
  function fieldHtml(f, val) {
    var id = "tf-" + f.k, lab = '<label for="' + id + '">' + esc(f.label) + "</label>";
    if (f.type === "textarea") { return '<div class="field">' + lab + '<textarea id="' + id + '" data-tf="' + f.k + '">' + esc(val) + "</textarea></div>"; }
    if (f.type === "select") {
      return '<div class="field">' + lab + '<select id="' + id + '" data-tf="' + f.k + '"><option value="">Select&hellip;</option>' + f.opts.map(function (o) { return "<option" + (o === val ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></div>";
    }
    return '<div class="field">' + lab + '<input id="' + id + '" data-tf="' + f.k + '" type="' + (f.type === "date" ? "date" : "text") + '" value="' + esc(val) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : "") + "></div>";
  }
  U.templatesView = function (base, list, id, title, groups) {
    if (!id) {
      var up = base === "learn" ? "#/learn" : "#/manage";
      var h = U.back(up, base === "learn" ? "Learn" : "Manage") + pageHead(title, "Fill in the fields, then copy, print or send. Drafts are saved on this device.");
      (groups || [[null, list]]).forEach(function (g) {
        if (g[0]) { h += '<div class="section-title"><h2>' + esc(g[0]) + "</h2></div>"; }
        h += '<div class="card list-card">' + g[1].map(function (t) {
          return '<a class="row-link" href="#/' + base + "/templates/" + t.id + '"><span class="grow"><strong>' + esc(t.title) + '</strong><br><span class="small muted">' + esc(t.desc) + '</span></span><span class="chev" aria-hidden="true">›</span></a>';
        }).join("") + "</div>";
      });
      return h;
    }
    var t = list.filter(function (x) { return x.id === id; })[0];
    if (!t) { return A.notFound(); }
    var draft = A.sget("tpl|" + t.id, {});
    return U.back("#/" + base + "/templates", "All templates") + pageHead(t.title, t.desc) +
      '<div class="btn-row no-print">' + A.markBtn(base + "/templates/" + t.id) + "</div>" +
      '<div class="card no-print"><h2>Details</h2><form id="tpl-form" autocomplete="off">' + t.fields.map(function (f) { return fieldHtml(f, tplValue(f, draft)); }).join("") + "</form></div>" +
      '<div class="card"><h2>Document</h2><pre class="tpl-out" id="tpl-out" tabindex="0">' + esc(tplText(t, draft)) + "</pre>" +
      '<h3>Evidence photos</h3>' + A.photoToolsHtml(A.siteId() + "|tpl|" + t.id + "#0", true) +
      '<div class="btn-row no-print"><button type="button" class="btn btn-primary" id="tpl-copy">Copy</button><button type="button" class="btn" id="tpl-print">Print / save as PDF</button><button type="button" class="btn" id="tpl-dl">Download .txt</button><button type="button" class="btn" id="tpl-mail">Email</button>' +
      '<button type="button" class="btn btn-primary" id="tpl-share">Share</button>' +
      '<button type="button" class="btn" id="tpl-refresh">Refresh auto-filled fields</button><button type="button" class="btn btn-danger" id="tpl-clear">Clear draft</button></div></div>';
  };
  U.tplBinder = function (base, list, id) {
    var t = list.filter(function (x) { return x.id === id; })[0];
    if (!t) { return; }
    var key = "tpl|" + t.id, draft = A.sget(key, {});
    function out() { return tplText(t, draft); }
    function sync() { var o = $("#tpl-out"); if (o) { o.textContent = out(); } }
    $$("[data-tf]").forEach(function (el) {
      var h = function () {
        draft[el.getAttribute("data-tf")] = el.value;
        A.sset(key, draft);
        if (el.getAttribute("data-tf") === "month") { return; }
        sync();
      };
      el.addEventListener("input", h);
      el.addEventListener("change", function () { h(); if (el.getAttribute("data-tf") === "month") { A.render(); } });
    });
    var name = (t.id + "-" + A.siteName() + "-" + today()).replace(/[^A-Za-z0-9._-]+/g, "_");
    var on = function (sel, fn) { var b = $(sel); if (b) { b.addEventListener("click", fn); } };
    on("#tpl-copy", function () { A.copyText(out(), "Document copied"); });
    on("#tpl-print", function () { window.print(); });
    on("#tpl-dl", function () { A.download(name + ".txt", out(), "text/plain;charset=utf-8"); });
    on("#tpl-mail", function () { window.location.href = "mailto:?subject=" + encodeURIComponent(t.title + " - " + A.siteName()) + "&body=" + encodeURIComponent(out()); });
    on("#tpl-share", function () { A.shareText(t.title + " - " + A.siteName(), out()); });
    on("#tpl-refresh", function () {
      t.fields.forEach(function (f) { if (f.auto) { delete draft[f.k]; } });
      A.sset(key, draft); A.render(); toast("Auto-filled fields refreshed");
    });
    on("#tpl-clear", function () { A.sdel(key); A.render(); toast("Draft cleared"); });
  };

  /* ---------- Learn hub and router ---------- */
  function learnHub() {
    var p = first90Progress(), best = A.store.get("quizbest", {}), tried = Object.keys(best).length;
    return pageHead("Learn", "A starting path for new safety officers. Work through it at your own pace.") + '<div class="grid">' +
      U.hub("learn/first90", "First 90 days", p.done + " of " + p.total + " tasks done") +
      U.hub("learn/inspect", "Guided inspection", "Step through a checklist with what-good-looks-like prompts") +
      U.hub("learn/glossary", "Glossary", X.glossary.length + " plain-language terms") +
      U.hub("learn/authority", "Authority and escalation", "Stop-work, who to tell, how to write an observation") +
      U.hub("learn/quiz", "Practice quizzes", tried + " of " + X.quizzes.length + " tried") +
      U.hub("learn/templates", "Report templates", "Observation, NCR, stop-work notice, incident notification, daily report") +
      '</div><div class="callout warn"><strong>Guidance only</strong>' + esc(D.meta.disclaimer) + "</div>";
  }
  A.views.learn = function (param) {
    var p = (param || "").split("/");
    switch (p[0]) {
      case "first90": return first90View();
      case "glossary": return glossaryView();
      case "authority": return authorityView();
      case "quiz": return quizView(p[1]);
      case "inspect": return inspectView(p[1]);
      case "templates": return U.templatesView("learn", X.reportTemplates, p[1], "Report templates");
      case "": return learnHub();
      default: return A.notFound();
    }
  };

  A.bind("learn", function (p) {
    var part = (p.param || "").split("/"), sec = part[0];
    if (sec === "first90") {
      var s = $("#f90-start");
      if (s) {
        s.addEventListener("change", function () { var st = first90State(); st.start = s.value; A.store.set("first90", st); A.render(); });
      }
      $$("[data-f90]").forEach(function (cb) {
        cb.addEventListener("change", function () {
          var st = first90State(), k = cb.getAttribute("data-f90");
          if (cb.checked) { st.done[k] = true; } else { delete st.done[k]; }
          A.store.set("first90", st); A.render();
          var el = $("[data-f90='" + k + "']"); if (el) { el.focus(); }
        });
      });
    }
    if (sec === "glossary") {
      var q = $("#gl-q");
      if (q) {
        q.addEventListener("input", function () {
          var v = q.value.trim().toLowerCase(), shown = 0;
          $$(".gloss").forEach(function (g) {
            var ok = !v || g.getAttribute("data-k").indexOf(v) !== -1;
            g.hidden = !ok; if (ok) { shown++; }
          });
          $("#gl-empty").hidden = shown > 0;
        });
      }
    }
    if (sec === "quiz" && part[1]) {
      var qz = X.quizzes.filter(function (x) { return x.id === part[1]; })[0];
      if (!qz) { return; }
      $$("[data-qopt]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (QS.picked >= 0) { return; }
          QS.picked = +b.getAttribute("data-qopt");
          if (QS.picked === qz.qs[QS.i].a) { QS.score++; }
          A.render();
          var nx = $("#q-next"); if (nx) { nx.focus(); }
        });
      });
      var nx = $("#q-next");
      if (nx) {
        nx.addEventListener("click", function () {
          if (QS.i + 1 < qz.qs.length) { QS.i++; QS.picked = -1; }
          else {
            QS.done = true;
            var best = A.store.get("quizbest", {});
            if (best[qz.id] == null || QS.score > best[qz.id]) { best[qz.id] = QS.score; A.store.set("quizbest", best); }
          }
          A.render(); window.scrollTo(0, 0);
        });
      }
      var rs = $("[data-qrestart]");
      if (rs) { rs.addEventListener("click", function () { QS = { id: part[1], i: 0, picked: -1, score: 0, done: false }; A.render(); window.scrollTo(0, 0); }); }
    }
    if (sec === "inspect" && part[1]) {
      var c = D.checklists.filter(function (x) { return x.id === part[1]; })[0];
      if (!c) { return; }
      $$("[data-ins]").forEach(function (b) {
        b.addEventListener("click", function () {
          var act = b.getAttribute("data-ins"), i = IS.i;
          if (act === "pass") { A.setChecked(c, i, true); A.setFlag(c, i, false); A.buzz(); IS.i++; }
          else if (act === "skip") { IS.i++; }
          else if (act === "back") { IS.i = Math.max(0, i - 1); }
          else if (act === "restart") { IS.i = 0; }
          else if (act === "fail") { A.flagDialog(c, i, function () { IS.i++; A.render(); window.scrollTo(0, 0); }); return; }
          A.render(); window.scrollTo(0, 0);
        });
      });
    }
    if (sec === "templates" && part[1]) { U.tplBinder("learn", X.reportTemplates, part[1]); }
  });

  /* ---------- Role-based Home content ---------- */
  function learnHome() {
    var p = first90Progress();
    return '<div class="section-title"><h2>Your learning path</h2></div><div class="card">' + U.progress(p.pct, "First 90 days progress") +
      '<p class="small" style="margin:8px 0">' + p.done + " of " + p.total + " first-90-days tasks done.</p>" +
      (p.next ? "<p><strong>Next:</strong> " + esc(p.next.t) + "</p>" : "<p><strong>✔ All first-90-days tasks are done.</strong></p>") +
      '<div class="btn-row"><a class="btn btn-sm btn-primary" href="#/learn/first90">Open plan</a><a class="btn btn-sm" href="#/learn/quiz">Quizzes</a><a class="btn btn-sm" href="#/learn/glossary">Glossary</a></div></div>';
  }
  function seniorHome(s) {
    var id = A.siteId(), m = U.thisMonth(), d = A.sgetFor(id, "kpi", {})[m], base = A.sget("kpibase", 1000000), r = d ? U.rates(d, base) : null;
    var h = '<div class="section-title"><h2>Management snapshot</h2><a class="btn btn-sm" href="#/manage">Open</a></div><div class="stats">' +
      U.stat(r ? U.fmt(r.ltifr) : "-", "LTIFR this month") + U.stat(r ? U.fmt(r.trir) : "-", "TRIR this month") +
      U.stat(s.open, "Open actions") + U.stat(s.overdue, "Overdue actions", s.overdue ? "danger" : "") +
      U.stat(s.exp + s.soon, "Documents to renew", s.exp ? "danger" : "") + U.stat(s.nm, "Near misses this month") +
      U.stat(s.tbt, "Toolbox talks this month") + U.stat(s.ready + "%", "Today's readiness") + "</div>";
    if (!r) { h += '<p class="small muted">No hours entered for this month yet, so rates are blank. <a href="#/manage/kpi">Add them</a>.</p>'; }
    if (A.getSites().length > 1) { h += U.siteTable(); }
    return h;
  }
  A.setHomeExtra(function (role) {
    var s = U.siteStats(A.siteId()), h = "";
    if (s.exp || s.soon) {
      h += '<div class="callout ' + (s.exp ? "danger" : "warn") + '"><strong>' + (s.exp ? "⛔ " + s.exp + " expired document" + (s.exp === 1 ? "" : "s") : "⚠ Documents due soon") + "</strong>" +
        (s.soon ? s.soon + " expire within 30 days. " : "") + '<a href="#/manage/docs">Open the document tracker</a></div>';
    }
    return h + (role === "senior" ? seniorHome(s) : learnHome());
  });

  /* ---------- Search index ---------- */
  var idx = [
    { key: "learn", type: "Learn", title: "Learn hub", text: "new safety officer training path" },
    { key: "learn/first90", type: "Learn", title: "First 90 days plan", text: X.first90.map(function (p) { return p.title + " " + p.tasks.join(" "); }).join(" ") },
    { key: "learn/inspect", type: "Learn", title: "Guided inspection", text: "step by step walkthrough checklist what good looks like fail evidence" },
    { key: "learn/authority", type: "Learn", title: "Authority and escalation", text: X.authority.map(function (a) { return a.title + " " + a.points.join(" "); }).join(" ") },
    { key: "learn/quiz", type: "Quiz", title: "Practice quizzes", text: "test knowledge questions" },
    { key: "learn/templates", type: "Template", title: "Report templates", text: "observation ncr stop work notice incident notification daily report email" },
    { key: "manage", type: "Manage", title: "Manage hub", text: "senior officer management tools" },
    { key: "manage/kpi", type: "Manage", title: "KPI calculators (LTIFR, TRIR, severity)", text: "lost time injury frequency rate total recordable severity near miss ratio man-hours" },
    { key: "manage/sites", type: "Manage", title: "Sites and multi-site overview", text: "multiple projects sites switch" },
    { key: "manage/contractors", type: "Manage", title: "Contractor scorecards", text: "subcontractor performance rating review" },
    { key: "manage/docs", type: "Manage", title: "Document and expiry tracker", text: "certificates expiry lifting gear medical training permit reminder calendar" },
    { key: "manage/actions", type: "Manage", title: "Corrective action register", text: "actions owner due overdue closed defects audit findings" },
    { key: "manage/investigation", type: "Manage", title: "Investigation tools (fishbone, fault tree, cost)", text: "root cause fishbone ishikawa fault tree incident cost" },
    { key: "manage/templates", type: "Manage", title: "Management documents", text: "hse plan emergency response plan monthly report investigation report" },
    { key: "manage/induction", type: "Manage", title: "Site induction pack (multilingual)", text: "induction arabic hindi urdu sign in sheet rules" },
    { key: "manage/export", type: "Manage", title: "Export and backup", text: "csv pdf print backup restore json" }
  ];
  X.glossary.forEach(function (g) { idx.push({ key: "learn/glossary", type: "Glossary", title: "Glossary: " + g.t, text: g.d }); });
  X.quizzes.forEach(function (q) { idx.push({ key: "learn/quiz/" + q.id, type: "Quiz", title: "Quiz: " + q.title, text: q.intro }); });
  X.reportTemplates.forEach(function (t) { idx.push({ key: "learn/templates/" + t.id, type: "Template", title: t.title, text: t.desc }); });
  X.mgmtTemplates.forEach(function (t) { idx.push({ key: "manage/templates/" + t.id, type: "Template", title: t.title, text: t.desc }); });
  A.addIndex(idx);

  /* ---------- Hand over to the Manage module ---------- */
  if (typeof window.HSE_MANAGE === "function") { window.HSE_MANAGE(A, U); }
};
