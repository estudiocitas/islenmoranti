/* Panel de la profesional. Todo se guarda en este teléfono
   (localStorage). Al tocar «Publicar cambios», el panel escribe en
   GitHub el archivo datos.json que lee la página de clientas.
   Lo privado (clientas, nombres de la agenda, notas, motivos de
   bloqueo y la clave de GitHub) nunca se publica. */
"use strict";

/* Cada copia del sitio (cada amiga) guarda sus datos aparte, aunque
   compartan la misma cuenta de GitHub. */
var KEY = "panel-estado-v1:" + location.pathname.replace(/panel\.html$/, "");
var PLANGS = ["es", "en", "pt"];
var EMPTY_CFG = {
  marca: { nombre: "", nombreCorto: "", iniciales: "", instagram: "", idiomas: ["es", "en", "pt"], idiomaInicial: "es", tema: "esmeralda", roles: { es: "", en: "", pt: "" }, frase: { es: "", en: "", pt: "" } },
  contacto: { whatsapp: "", lugar: { es: "", en: "", pt: "" }, pago: { es: "", en: "", pt: "" }, deposito: { es: "", en: "", pt: "" } },
  categorias: [],
  fotos: [],
  fidelidad: { activa: false, meta: 10, premio: { es: "", en: "", pt: "" }, regla: { es: "", en: "", pt: "" } },
  horario: { dias: [1, 2, 3, 4, 5, 6], bloques: ["08-10", "10-12", "12-14", "14-16", "16-18", "18-20"], modo: "bloques", abre: "10:00", cierra: "19:00" },
  bloqueos: {},
  entrenos: []
};
/* Apariencias: colores de muestra, de la barra del teléfono y del icono. */
var TEMAS = {
  esmeralda: { barra: "#123325", fondo: "#f5f1e8", muestra: ["#123325", "#1f5a40", "#e6c36a"], icono: { bg: "#123325", aro: "#e6c36a", aro2: "#b98a2f", tinta: "#fbefcf" } },
  rosa: { barra: "#5c1f36", fondo: "#fbf4f3", muestra: ["#4a1730", "#a3446a", "#f0c0a0"], icono: { bg: "#5c1f36", aro: "#f0c0a0", aro2: "#c48a5e", tinta: "#ffe9dc" } },
  violeta: { barra: "#34205c", fondo: "#f6f3fb", muestra: ["#22143f", "#5a3a94", "#e8c98a"], icono: { bg: "#34205c", aro: "#e8c98a", aro2: "#b48a4a", tinta: "#f7eed8" } },
  claro: { barra: "#f3e9df", fondo: "#fbf8f5", muestra: ["#f6ece2", "#e7d3c0", "#84604a"], icono: { bg: "#f3e9df", aro: "#84604a", aro2: "#c9a27a", tinta: "#5e4535" } },
  noche: { barra: "#0b0b0c", fondo: "#0b0b0c", muestra: ["#050505", "#222226", "#d4af5a"], icono: { bg: "#0b0b0c", aro: "#e2bf6c", aro2: "#a8863f", tinta: "#f4e3b8" } }
};
var TEMA_ORDEN = ["esmeralda", "rosa", "violeta", "claro", "noche"];
function temaActual() { var t = S && S.cfg.marca.tema; return TEMAS[t] ? t : "esmeralda"; }
function applyPanelTheme() {
  var t = temaActual();
  document.documentElement.setAttribute("data-tema", t);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", TEMAS[t].barra);
}

var S = null;
var lang = "es";
var showPast = false;
var editingClient = null;
var clientSearch = "";

/* ---------- utilidades ---------- */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function P(key) {
  var v = (P18N[lang] && P18N[lang][key]) || P18N.es[key] || key;
  return v;
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pad2(n) { return (n < 10 ? "0" : "") + n; }
function todayKey() { var d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function fmtDate(key, withYear) {
  var p = key.split("-");
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return fechaUS(d, true);
}
function slotLabel(id) { for (var i = 0; i < SLOTS.length; i++) if (SLOTS[i].id === id) return SLOTS[i][lang] || id; return rangeLabel(id); }
var agendaDay = null;
function txAny(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  if (obj[lang]) return obj[lang];
  for (var i = 0; i < PLANGS.length; i++) if (obj[PLANGS[i]]) return obj[PLANGS[i]];
  return "";
}
function getPath(obj, path) {
  var parts = path.split("."), o = obj;
  for (var i = 0; i < parts.length; i++) { if (o == null) return ""; o = o[parts[i]]; }
  return o == null ? "" : o;
}
function setPath(obj, path, val) {
  var parts = path.split("."), o = obj;
  for (var i = 0; i < parts.length - 1; i++) {
    if (o[parts[i]] == null || typeof o[parts[i]] !== "object") o[parts[i]] = {};
    o = o[parts[i]];
  }
  o[parts[parts.length - 1]] = val;
}
function mergeCfg(src) {
  var out = clone(EMPTY_CFG);
  if (!src) return out;
  ["marca", "contacto", "horario"].forEach(function (k) {
    if (src[k]) for (var f in src[k]) out[k][f] = src[k][f];
  });
  ["roles", "frase"].forEach(function (k) { if (!out.marca[k] || typeof out.marca[k] !== "object") out.marca[k] = {}; });
  ["lugar", "pago", "deposito"].forEach(function (k) { if (!out.contacto[k] || typeof out.contacto[k] !== "object") out.contacto[k] = { es: String(out.contacto[k] || "") }; });
  out.fotos = Array.isArray(src.fotos) ? src.fotos.filter(function (f) { return f && typeof f.f === "string"; }) : [];
  out.categorias = clone(categoriasDe(src)).map(function (c, i) {
    return { id: String(c.id || "c" + i), tipo: c.tipo || "otro", nombre: c.nombre && typeof c.nombre === "object" ? c.nombre : {}, servicios: Array.isArray(c.servicios) ? c.servicios : [] };
  });
  if (src.fidelidad) for (var ff in src.fidelidad) out.fidelidad[ff] = src.fidelidad[ff];
  ["premio", "regla"].forEach(function (k) { if (!out.fidelidad[k] || typeof out.fidelidad[k] !== "object") out.fidelidad[k] = {}; });
  if (src.bloqueos) out.bloqueos = src.bloqueos;
  if (Array.isArray(src.entrenos)) out.entrenos = src.entrenos;
  return out;
}

/* ---------- guardar ---------- */
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("⚠ " + e.message); }
}
function changed() { S.dirty = true; persist(); renderStatus(); }
var toastTimer = null;
function toast(text) {
  var t = document.getElementById("p-toast");
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
}

/* ---------- cabecera, idioma, pestañas, estado ---------- */
var TABS = ["agenda", "hours", "services", "photos", "train", "clients", "page", "publish"];
function renderHeader() {
  applyPanelTheme();
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  var m = S.cfg.marca;
  document.getElementById("p-mono").textContent = m.iniciales || "··";
  document.getElementById("p-title").textContent = P("title") + (m.nombreCorto || m.nombre ? " · " + (m.nombreCorto || m.nombre) : "");
  document.getElementById("p-sub").textContent = P("sub");
  document.title = P("title");
  var lh = "";
  for (var i = 0; i < PLANGS.length; i++) lh += '<button type="button" data-plang="' + PLANGS[i] + '" aria-pressed="' + (PLANGS[i] === lang) + '">' + PLANGS[i].toUpperCase() + "</button>";
  document.getElementById("p-lang").innerHTML = lh;
  var th = "";
  var names = { agenda: "tab_agenda", hours: "tab_hours", services: "tab_services", photos: "tab_photos", train: "tab_train", clients: "tab_clients", page: "tab_page", publish: "tab_publish" };
  for (var t = 0; t < TABS.length; t++) th += '<button type="button" class="tab" role="tab" data-tab="' + TABS[t] + '" aria-selected="' + (S.tab === TABS[t]) + '">' + P(names[TABS[t]]) + "</button>";
  document.getElementById("p-tabs").innerHTML = th;
}
function renderStatus() {
  var el = document.getElementById("p-status");
  if (S.dirty) {
    el.className = "status dirty";
    el.innerHTML = "<span>" + P("unpublished") + '</span><button type="button" class="btn gold small" data-act="publish">' + P("publish_now") + "</button>";
  } else {
    el.className = "status clean";
    el.innerHTML = "<span>" + P("published_ok") + "</span><span>" + P("last_pub") + ": " + (S.lastPub ? new Date(S.lastPub).toLocaleString(P("months_locale")) : P("never")) + "</span>";
  }
}
function render() {
  renderHeader();
  renderStatus();
  var fn = { agenda: viewAgenda, hours: viewHours, services: viewServices, photos: viewPhotos, train: viewTrain, clients: viewClients, page: viewPage, publish: viewPublish }[S.tab] || viewAgenda;
  var main = document.getElementById("p-main");
  try {
    main.innerHTML = fn();
    afterRender();
  } catch (e) {
    /* Si algo falla, se muestra el motivo en vez de dejar la pantalla vacía. */
    var faltan = [];
    if (typeof SLOTS === "undefined") faltan.push("contenido.js");
    if (typeof EXERCISES === "undefined" || typeof CATEGORIAS === "undefined") faltan.push("ejercicios.js");
    if (typeof P18N === "undefined") faltan.push("textos-panel.js");
    main.innerHTML = '<section class="card"><h2>' + esc(P("err_h")) + "</h2><p>" + esc(P("err_p")) + "</p>" +
      '<p class="msg err">' + esc((e && (e.message || e)) + (faltan.length ? " · " + P("err_missing") + ": " + faltan.join(", ") : "")) + "</p>" +
      '<div class="actions"><button type="button" class="btn" data-act="reload">' + esc(P("err_reload")) + "</button></div></section>";
  }
}

/* ---------- opciones de servicio ---------- */
function catNameP(c) { return txAny(c.nombre) || catTipo(c.tipo)[lang] || catTipo(c.tipo).es; }
function serviceOptions(selected) {
  var h = "", cs = S.cfg.categorias;
  for (var c = 0; c < cs.length; c++) {
    var cat = cs[c], list = cat.servicios || [];
    h += '<optgroup label="' + esc(catTipo(cat.tipo).ic + " " + catNameP(cat)) + '">';
    h += '<option value="' + esc(cat.id) + '|"' + (selected === cat.id + "|" ? " selected" : "") + ">" + esc(catNameP(cat)) + "</option>";
    for (var i = 0; i < list.length; i++) {
      var nm = txAny(list[i].nombre);
      if (!nm) continue;
      var v = cat.id + "|" + nm;
      h += '<option value="' + esc(v) + '"' + (selected === v ? " selected" : "") + ">" + esc(nm) + "</option>";
    }
    h += "</optgroup>";
  }
  return h;
}
function catLabel(cat) {
  for (var i = 0; i < S.cfg.categorias.length; i++) if (S.cfg.categorias[i].id === cat) return catNameP(S.cfg.categorias[i]);
  return P(cat === "nails" ? "cat_nails" : cat === "training" ? "cat_train" : "cat_both");
}
function slotOptions(selected) {
  var h = "";
  for (var i = 0; i < SLOTS.length; i++) h += '<option value="' + SLOTS[i].id + '"' + (selected === SLOTS[i].id ? " selected" : "") + ">" + esc(SLOTS[i][lang]) + "</option>";
  return h;
}

/* ---------- AGENDA ---------- */
function keyOf(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
/* Vista del día: citas por hora, huecos libres y bloqueos, como una agenda de salón. */
function viewDay() {
  var key = agendaDay || todayKey();
  var d0 = new Date(key + "T12:00:00");
  var monday = new Date(d0); monday.setDate(d0.getDate() - ((d0.getDay() + 6) % 7));
  var dows = P("dows_short");
  var strip = "";
  for (var i = 0; i < 7; i++) {
    var dd = new Date(monday); dd.setDate(monday.getDate() + i);
    var k = keyOf(dd);
    var n = S.reservas.filter(function (r) { return r.fecha === k && r.estado !== "cancelled"; }).length;
    var work = S.cfg.horario.dias.indexOf(dd.getDay()) >= 0;
    strip += '<button type="button" class="ag-d' + (k === key ? " on" : "") + (k === todayKey() ? " today" : "") + '" data-act="ag-day" data-date="' + k + '">' +
      "<span>" + esc(dows[dd.getDay()]) + "</span><strong>" + dd.getDate() + "</strong><small>" + (work ? (n || "·") : "—") + "</small></button>";
  }
  var dr;
  if (horasSueltas(S.cfg.horario)) dr = horarioDia(S.cfg.horario);
  else {
    var rs = S.cfg.horario.bloques.map(rangeOf).filter(Boolean);
    dr = rs.length ? [Math.min.apply(null, rs.map(function (x) { return x[0]; })), Math.max.apply(null, rs.map(function (x) { return x[1]; }))] : [480, 1200];
  }
  var bl = S.cfg.bloqueos[key] || [];
  var items = [];
  S.reservas.forEach(function (r) { if (r.fecha === key && r.estado !== "cancelled") { var rg = rangeOf(r.bloque); if (rg) items.push({ t: "bk", r: r, rg: rg }); } });
  if (bl.indexOf("all") < 0) bl.forEach(function (b) { var rg = rangeOf(b); if (rg) items.push({ t: "bl", rg: rg }); });
  items.sort(function (a, b) { return a.rg[0] - b.rg[0] || a.rg[1] - b.rg[1]; });
  var work = S.cfg.horario.dias.indexOf(d0.getDay()) >= 0;
  var rows = "", cursor = dr[0], free = 0;
  function gap(a, b) { if (b - a >= PASO_MIN) { rows += '<div class="ag-row"><span class="ag-t">' + hora12(a) + '</span><div class="ag-free">' + P("ag_free") + " " + fmtDur(b - a) + "</div></div>"; free += b - a; } }
  if (bl.indexOf("all") >= 0) rows = '<div class="ag-row"><span class="ag-t"></span><div class="ag-block">' + P("ag_blocked_day") + ((S.motivos || {})[key] ? " · " + esc(S.motivos[key]) : "") + "</div></div>";
  else if (!work && !items.length) rows = '<p class="empty">' + P("ag_closed") + "</p>";
  else {
    items.forEach(function (it) {
      if (it.rg[0] > cursor) gap(cursor, Math.min(it.rg[0], dr[1]));
      var lbl = '<span class="ag-t">' + hora12(it.rg[0]) + "</span>";
      if (it.t === "bl") rows += '<div class="ag-row">' + lbl + '<div class="ag-block">' + P("ag_blocked") + " · " + rangeLabel(m2hm(it.rg[0]) + "-" + m2hm(it.rg[1])) + ((S.motivos || {})[key] ? " · " + esc(S.motivos[key]) : "") + "</div></div>";
      else {
        var r = it.r, st = r.estado || "pending", cl = clashes(r).length;
        rows += '<div class="ag-row">' + lbl + '<div class="ag-bk ' + st + '"><div class="bk-top"><span class="bk-name">' + esc(r.nombre) + '</span><span class="pill ' + st + '">' + P("st_" + st) + "</span></div>" +
          '<div class="bk-meta">' + esc(r.svc || catLabel(r.cat)) + " · " + fmtDur(it.rg[1] - it.rg[0]) + " · " + rangeLabel(r.bloque) + "</div>" +
          (cl ? '<div class="alert">⚠ ' + P("ag_overlap") + "</div>" : "") +
          '<div class="actions">' + (st === "pending" ? '<button type="button" class="btn small" data-act="confirm" data-id="' + r.id + '">' + P("btn_confirm") + "</button>" : '<a class="btn small" target="_blank" rel="noopener" href="' + esc(notifyLink(r)) + '">' + P("btn_notify") + "</a>") +
          '<button type="button" class="btn ghost small" data-act="cancel" data-id="' + r.id + '">' + P("btn_cancel") + "</button></div></div></div>";
      }
      cursor = Math.max(cursor, it.rg[1]);
    });
    if (work && cursor < dr[1]) gap(cursor, dr[1]);
  }
  var nB = items.filter(function (x) { return x.t === "bk"; }).length;
  return '<section class="card"><div class="ag-head"><button type="button" class="btn ghost small" data-act="ag-week" data-dir="-1" aria-label="' + esc(P("ag_prev")) + '">‹</button>' +
    "<h2>" + esc(fmtDate(key, true)) + '</h2><button type="button" class="btn ghost small" data-act="ag-week" data-dir="1" aria-label="' + esc(P("ag_next")) + '">›</button></div>' +
    '<div class="ag-strip">' + strip + "</div>" +
    (key !== todayKey() ? '<div class="actions"><button type="button" class="btn ghost small" data-act="ag-today">' + P("ag_today") + "</button></div>" : "") +
    '<div class="ag-list">' + rows + "</div>" +
    '<p class="hint">' + P("ag_summary").replace("{n}", nB).replace("{f}", fmtDur(free)) + "</p></section>";
}
function viewAgenda() {
  var h = viewDay() + '<section class="card"><h2>' + P("paste_h") + "</h2><p>" + P("paste_p") + "</p>" +
    '<div class="field"><textarea id="paste-box" placeholder="' + esc(P("paste_ph")) + '"></textarea></div>' +
    '<div class="actions"><button type="button" class="btn" data-act="paste">' + P("paste_btn") + '</button></div><p class="msg" id="paste-msg"></p></section>';

  h += '<section class="card"><h2>' + P("manual_h") + "</h2>" +
    '<div class="row2"><div class="field"><label for="m-date">' + P("f_date") + '</label><input type="date" id="m-date" min="' + todayKey() + '"></div>' +
    (horasSueltas(S.cfg.horario)
      ? '<div class="field"><label for="m-time">' + P("f_time") + '</label><input type="time" id="m-time" step="900" value="' + esc(S.cfg.horario.abre || "10:00") + '"></div></div>'
      : '<div class="field"><label for="m-slot">' + P("f_slot") + '</label><select id="m-slot">' + slotOptions("") + "</select></div></div>") +
    '<div class="field"><label for="m-svc">' + P("f_service") + '</label><select id="m-svc">' + serviceOptions(S.cfg.categorias[0] ? S.cfg.categorias[0].id + "|" : "") + "</select></div>" +
    '<div class="row2"><div class="field"><label for="m-name">' + P("f_name") + '</label><input type="text" id="m-name" autocomplete="off"></div>' +
    '<div class="field"><label for="m-tel">' + P("f_phone") + '</label><input type="tel" id="m-tel" autocomplete="off"></div></div>' +
    '<div class="field"><label for="m-note">' + P("f_note") + '</label><input type="text" id="m-note" autocomplete="off"></div>' +
    '<div class="actions"><button type="button" class="btn" data-act="add-booking">' + P("add_btn") + '</button></div><p class="msg" id="manual-msg"></p></section>';

  var tk = todayKey();
  var list = S.reservas.slice().sort(function (a, b) { return (a.fecha + a.bloque).localeCompare(b.fecha + b.bloque); });
  var up = list.filter(function (r) { return r.fecha >= tk; });
  var past = list.filter(function (r) { return r.fecha < tk; }).reverse();
  h += '<section class="card"><h2>' + P("list_h") + "</h2>";
  h += up.length ? bookingsHtml(up) : '<p class="empty">' + P("list_empty") + "</p>";
  if (past.length) {
    h += '<div class="actions"><button type="button" class="btn ghost small" data-act="toggle-past">' + P(showPast ? "hide_past" : "show_past") + " (" + past.length + ")</button></div>";
    if (showPast) h += bookingsHtml(past);
  }
  return h + "</section>";
}
function bookingsHtml(list) {
  var h = "", lastDay = "";
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (r.fecha !== lastDay) { h += '<div class="day-h">' + esc(fmtDate(r.fecha)) + "</div>"; lastDay = r.fecha; }
    var st = r.estado || "pending";
    var cl = findClientByName(r.nombre);
    h += '<div class="bk ' + st + '"><div class="bk-top"><span class="bk-name">' + esc(r.nombre) + '</span><span class="pill ' + st + '">' + P("st_" + st) + "</span></div>" +
      '<div class="bk-meta">' + esc(slotLabel(r.bloque)) + " · " + esc(r.svc || catLabel(r.cat)) + (r.tel ? " · " + esc(r.tel) : "") + "</div>" +
      (r.nota ? '<div class="bk-meta">' + esc(r.nota) + "</div>" : "") +
      (cl && cl.alergias ? '<div class="alert">⚠ ' + P("cl_allergy_alert") + ": " + esc(cl.alergias) + "</div>" : "") +
      '<div class="actions">';
    if (st === "pending") h += '<button type="button" class="btn small" data-act="confirm" data-id="' + r.id + '">' + P("btn_confirm") + "</button>";
    if (st === "confirmed") h += '<a class="btn small" target="_blank" rel="noopener" href="' + esc(notifyLink(r)) + '">' + P("btn_notify") + "</a>";
    if (st !== "cancelled") h += '<button type="button" class="btn ghost small" data-act="cancel" data-id="' + r.id + '">' + P("btn_cancel") + "</button>";
    else h += '<button type="button" class="btn ghost small" data-act="reopen" data-id="' + r.id + '">' + P("btn_reopen") + "</button>";
    h += '<button type="button" class="btn danger small" data-act="delete" data-id="' + r.id + '">' + P("btn_delete") + "</button></div></div>";
  }
  return h;
}
function notifyLink(r) {
  var txt = P("notify_msg").replace("{c}", r.nombre).replace("{d}", fmtDate(r.fecha)).replace("{h}", slotLabel(r.bloque));
  var num = String(r.tel || "").replace(/\D/g, "");
  return "https://wa.me/" + num + "?text=" + encodeURIComponent(txt);
}
function findClientByName(name) {
  var n = String(name || "").trim().toLowerCase();
  if (!n) return null;
  for (var i = 0; i < S.clientas.length; i++) if (String(S.clientas[i].nombre || "").trim().toLowerCase() === n) return S.clientas[i];
  return null;
}
function findBooking(id) { for (var i = 0; i < S.reservas.length; i++) if (S.reservas[i].id === id) return S.reservas[i]; return null; }
function isBlocked(fecha, bloque) {
  var b = S.cfg.bloqueos[fecha] || [], rg = rangeOf(bloque);
  return b.indexOf("all") >= 0 || b.some(function (x) { return x === bloque || overlaps(rangeOf(x), rg); });
}
function clashes(r) {
  var rg = rangeOf(r.bloque);
  return S.reservas.filter(function (o) { return o.id !== r.id && o.estado !== "cancelled" && o.fecha === r.fecha && (o.bloque === r.bloque || overlaps(rangeOf(o.bloque), rg)); });
}
function svcByName(catId, name) {
  for (var c = 0; c < S.cfg.categorias.length; c++) {
    var cat = S.cfg.categorias[c];
    if (cat.id !== catId) continue;
    for (var i = 0; i < cat.servicios.length; i++) if (txAny(cat.servicios[i].nombre) === name) return cat.servicios[i];
  }
  return null;
}

function parseMessage(text) {
  var m = /#R\s+(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2}-\d{1,2}:\d{2}|\d{2}-\d{2})\s+([A-Za-z0-9_-]+)/.exec(text);
  if (!m) return null;
  var nm = /(?:soy|I'm|I am|sou)\s+([^.\n]+?)\./i.exec(text);
  var sv = /"([^"]+)"/.exec(text);
  return { fecha: m[1], bloque: m[2], cat: m[3], nombre: nm ? nm[1].trim() : "?", svc: sv ? sv[1] : "" };
}
function addBooking(b, msgId) {
  var dup = S.reservas.filter(function (r) { return r.fecha === b.fecha && r.bloque === b.bloque && r.nombre.toLowerCase() === b.nombre.toLowerCase(); });
  if (dup.length) { toast(P("paste_ok")); return; }
  b.id = uid(); b.estado = "pending"; b.creada = new Date().toISOString();
  S.reservas.push(b);
  persist();
  render();
  var el = document.getElementById(msgId);
  if (el) { el.className = "msg ok"; el.textContent = P("paste_ok"); }
}

/* ---------- HORARIO ---------- */
function viewHours() {
  var dl = P("dows_long");
  var order = [1, 2, 3, 4, 5, 6, 0];
  var h = '<section class="card"><h2>' + P("days_h") + '</h2><div class="checks">';
  for (var i = 0; i < order.length; i++) {
    var d = order[i];
    h += '<label class="check"><input type="checkbox" data-day="' + d + '"' + (S.cfg.horario.dias.indexOf(d) >= 0 ? " checked" : "") + ">" + dl[d] + "</label>";
  }
  var libre = horasSueltas(S.cfg.horario);
  h += '</div><h3>' + P("mode_h") + '</h3><p class="hint">' + P("mode_p") + '</p><div class="actions">' +
    '<button type="button" class="btn' + (libre ? " ghost" : "") + ' small" data-act="mode" data-mode="bloques">' + P("mode_blocks") + "</button>" +
    '<button type="button" class="btn' + (libre ? "" : " ghost") + ' small" data-act="mode" data-mode="libre">' + P("mode_free") + "</button></div>";
  if (libre) {
    h += '<div class="row2"><div class="field"><label>' + P("open_at") + '</label><input type="time" step="900" data-path="horario.abre" value="' + esc(S.cfg.horario.abre || "10:00") + '"></div>' +
      '<div class="field"><label>' + P("close_at") + '</label><input type="time" step="900" data-path="horario.cierra" value="' + esc(S.cfg.horario.cierra || "19:00") + '"></div></div>' +
      '<p class="hint">' + P("mode_free_note") + "</p></section>";
  } else {
    h += '<h3>' + P("slots_h") + '</h3><p class="hint">' + P("slots_p") + '</p><div class="checks">';
    for (var s = 0; s < SLOTS.length; s++) {
      h += '<label class="check"><input type="checkbox" data-offer="' + SLOTS[s].id + '"' + (S.cfg.horario.bloques.indexOf(SLOTS[s].id) >= 0 ? " checked" : "") + ">" + esc(SLOTS[s][lang]) + "</label>";
    }
    h += "</div></section>";
  }

  h += '<section class="card"><h2>' + P("block_h") + "</h2><p>" + P("block_p") + "</p>" +
    '<div class="field"><label for="b-date">' + P("f_date") + '</label><input type="date" id="b-date" min="' + todayKey() + '"></div>' +
    '<div class="checks"><label class="check"><input type="checkbox" id="b-all">' + P("block_all") + "</label>";
  if (libre) h += '</div><div class="row2"><div class="field"><label for="b-from">' + P("block_from") + '</label><input type="time" step="900" id="b-from"></div><div class="field"><label for="b-to">' + P("block_to") + '</label><input type="time" step="900" id="b-to"></div></div><div>';
  else for (var k = 0; k < SLOTS.length; k++) h += '<label class="check"><input type="checkbox" data-bslot="' + SLOTS[k].id + '">' + esc(SLOTS[k][lang]) + "</label>";
  h += '</div><div class="field"><label for="b-reason">' + P("block_reason") + '</label><input type="text" id="b-reason" autocomplete="off"></div>' +
    '<div class="actions"><button type="button" class="btn" data-act="block">' + P("block_btn") + '</button></div><p class="msg" id="block-msg"></p>';

  var keys = Object.keys(S.cfg.bloqueos).filter(function (k2) { return k2 >= todayKey(); }).sort();
  h += "<h3>" + P("blocks_list") + "</h3>";
  if (!keys.length) h += '<p class="empty">' + P("blocks_empty") + "</p>";
  for (var j = 0; j < keys.length; j++) {
    var arr = S.cfg.bloqueos[keys[j]];
    var what = arr.indexOf("all") >= 0 ? P("block_all") : arr.map(slotLabel).join(", ");
    var why = (S.motivos || {})[keys[j]];
    h += '<div class="list-row"><span><strong>' + esc(fmtDate(keys[j], true)) + "</strong><br><span class=\"hint\">" + esc(what) + (why ? " · " + esc(why) : "") + "</span></span>" +
      '<button type="button" class="btn ghost small" data-act="unblock" data-date="' + keys[j] + '">' + P("unblock") + "</button></div>";
  }
  return h + "</section>";
}

/* ---------- SERVICIOS (categorías que elige la dueña) ---------- */
function tipoOptions(sel) {
  var h = "";
  for (var i = 0; i < CAT_TIPOS.length; i++) h += '<option value="' + CAT_TIPOS[i].id + '"' + (sel === CAT_TIPOS[i].id ? " selected" : "") + ">" + CAT_TIPOS[i].ic + " " + esc(CAT_TIPOS[i][lang] || CAT_TIPOS[i].es) + "</option>";
  return h;
}
function viewServices() {
  var langs = S.cfg.marca.idiomas && S.cfg.marca.idiomas.length ? S.cfg.marca.idiomas : ["es"];
  var cs = S.cfg.categorias;
  var h = '<section class="card"><h2>' + P("cat_h") + "</h2><p>" + P("cat_p") + "</p>" +
    '<div class="row2"><div class="field"><label for="cat-new">' + P("cat_type") + '</label><select id="cat-new">' + tipoOptions("masajes") + "</select></div>" +
    '<div class="field" style="align-self:end"><button type="button" class="btn" data-act="cat-add">+ ' + P("cat_add") + "</button></div></div></section>";
  for (var c = 0; c < cs.length; c++) {
    var cat = cs[c], list = cat.servicios;
    var cb = "categorias." + c;
    h += '<section class="card"><h2>' + catTipo(cat.tipo).ic + " " + esc(catNameP(cat)) + "</h2>" +
      '<div class="field"><label>' + P("cat_type") + '</label><select data-path="' + cb + '.tipo" data-rerender="1">' + tipoOptions(cat.tipo) + "</select></div>";
    for (var l0 = 0; l0 < langs.length; l0++) {
      var dn = catTipo(cat.tipo)[langs[l0]] || "";
      h += '<div class="field"><label>' + P("cat_name") + " (" + langs[l0].toUpperCase() + ')</label><input type="text" placeholder="' + esc(dn) + '" data-path="' + cb + ".nombre." + langs[l0] + '" value="' + esc(cat.nombre[langs[l0]] || "") + '"></div>';
    }
    h += "<p>" + P("svc_p") + "</p>";
    if (!list.length) h += '<p class="empty">' + P("svc_empty") + "</p>";
    for (var i = 0; i < list.length; i++) {
      var base = cb + ".servicios." + i;
      h += '<div class="svc-item">';
      for (var l = 0; l < langs.length; l++) {
        h += '<div class="field"><label>' + P("svc_name") + " (" + langs[l].toUpperCase() + ')</label><input type="text" data-path="' + base + ".nombre." + langs[l] + '" value="' + esc(getPath(S.cfg, base + ".nombre." + langs[l])) + '"></div>';
      }
      h += '<div class="row2"><div class="field"><label>' + P("svc_price") + '</label><input type="text" data-path="' + base + '.precio" value="' + esc(list[i].precio || "") + '"></div>' +
        '<div class="field"><label>' + P("svc_min") + '</label><input type="number" min="5" max="600" step="5" inputmode="numeric" data-path="' + base + '.min" value="' + esc(parseInt(list[i].min, 10) > 0 ? list[i].min : svcMinutes(list[i])) + '"></div></div>' +
        '<div class="actions">' + (i > 0 ? '<button type="button" class="btn ghost small" data-act="svc-up" data-ci="' + c + '" data-i="' + i + '">↑ ' + P("svc_up") + "</button>" : "") +
        '<button type="button" class="btn danger small" data-act="svc-del" data-ci="' + c + '" data-i="' + i + '">' + P("svc_remove") + "</button></div></div>";
    }
    h += '<div class="actions"><button type="button" class="btn" data-act="svc-add" data-ci="' + c + '">+ ' + P("svc_add") + "</button>" +
      (c > 0 ? '<button type="button" class="btn ghost small" data-act="cat-up" data-ci="' + c + '">↑ ' + P("svc_up") + "</button>" : "") +
      '<button type="button" class="btn danger small" data-act="cat-del" data-ci="' + c + '">' + P("cat_remove") + "</button></div></section>";
  }
  return h;
}

/* ---------- ENTRENOS ---------- */
function exByIdP(id) { for (var i = 0; i < EXERCISES.length; i++) if (EXERCISES[i].id === id) return EXERCISES[i]; return null; }
function exName(ex) { return ex.name[lang] || ex.name.es; }
function exerciseOptions(selected) {
  var h = "";
  for (var c = 0; c < CATEGORIAS.length; c++) {
    h += '<optgroup label="' + esc(CATEGORIAS[c][lang] || CATEGORIAS[c].es) + '">';
    for (var i = 0; i < EXERCISES.length; i++) {
      var ex = EXERCISES[i];
      if (ex.cat !== CATEGORIAS[c].id) continue;
      h += '<option value="' + ex.id + '"' + (ex.id === selected ? " selected" : "") + ">" + esc(exName(ex)) + "</option>";
    }
    h += "</optgroup>";
  }
  return h;
}
function newItem(exId) {
  var ex = exByIdP(exId) || EXERCISES[0];
  return { id: ex.id, series: ex.sets, reps: ex.reps, tipo: ex.timed ? "seg" : "reps", lado: ex.perSide };
}
function viewTrain() {
  var langs = S.cfg.marca.idiomas && S.cfg.marca.idiomas.length ? S.cfg.marca.idiomas : ["es"];
  var list = S.cfg.entrenos;
  var dl = P("dows_long");
  var order = [1, 2, 3, 4, 5, 6, 0];
  var h = '<section class="card"><h2>' + P("tr_h") + "</h2><p>" + P("tr_p").replace("{k}", EXERCISES.length) + "</p>";
  if (!list.length) {
    h += '<p class="empty">' + P("tr_empty") + '</p><div class="actions"><button type="button" class="btn" data-act="tr-sample">' + P("tr_sample") + '</button><button type="button" class="btn ghost" data-act="tr-new">+ ' + P("tr_new") + "</button></div>";
  }
  h += "</section>";
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (!r.nombre || typeof r.nombre !== "object") r.nombre = {};
    if (!Array.isArray(r.dias)) r.dias = [];
    if (!Array.isArray(r.ejercicios)) r.ejercicios = [];
    var base = "entrenos." + i;
    h += '<section class="card"><h2>' + esc(txAny(r.nombre) || P("tr_untitled")) + "</h2>";
    for (var l = 0; l < langs.length; l++) {
      h += '<div class="field"><label>' + P("tr_name") + " (" + langs[l].toUpperCase() + ')</label><input type="text" data-path="' + base + ".nombre." + langs[l] + '" value="' + esc(r.nombre[langs[l]] || "") + '"></div>';
    }
    h += '<div class="field"><span class="lbl">' + P("tr_days") + '</span><div class="checks">';
    for (var d = 0; d < order.length; d++) {
      h += '<label class="check"><input type="checkbox" data-rday="' + i + "|" + order[d] + '"' + (r.dias.map(Number).indexOf(order[d]) >= 0 ? " checked" : "") + ">" + dl[order[d]].slice(0, 3) + "</label>";
    }
    h += "</div></div><h3>" + P("tr_ex") + " (" + r.ejercicios.length + ")</h3>";
    for (var j = 0; j < r.ejercicios.length; j++) {
      var it = r.ejercicios[j], eb = base + ".ejercicios." + j;
      h += '<div class="svc-item"><div class="field" style="margin-top:0"><label>' + (j + 1) + ". " + P("tr_exercise") + '</label><select data-path="' + eb + '.id">' + exerciseOptions(it.id) + "</select></div>" +
        '<div class="row3"><div class="field"><label>' + P("tr_series") + '</label><input type="number" min="1" inputmode="numeric" data-path="' + eb + '.series" value="' + esc(it.series) + '"></div>' +
        '<div class="field"><label>' + P(it.tipo === "seg" ? "tr_secs" : "tr_reps") + '</label><input type="number" min="1" inputmode="numeric" data-path="' + eb + '.reps" value="' + esc(it.reps) + '"></div>' +
        '<div class="field"><label>' + P("tr_type") + '</label><select data-path="' + eb + '.tipo"><option value="reps"' + (it.tipo !== "seg" ? " selected" : "") + ">" + P("tr_type_reps") + '</option><option value="seg"' + (it.tipo === "seg" ? " selected" : "") + ">" + P("tr_type_sec") + "</option></select></div></div>" +
        '<div class="actions"><label class="check"><input type="checkbox" data-rlado="' + i + "|" + j + '"' + (it.lado ? " checked" : "") + ">" + P("tr_side") + "</label>" +
        (j > 0 ? '<button type="button" class="btn ghost small" data-act="tr-ex-up" data-i="' + i + '" data-j="' + j + '">↑ ' + P("svc_up") + "</button>" : "") +
        '<button type="button" class="btn danger small" data-act="tr-ex-del" data-i="' + i + '" data-j="' + j + '">' + P("svc_remove") + "</button></div></div>";
    }
    h += '<div class="actions"><button type="button" class="btn" data-act="tr-ex-add" data-i="' + i + '">+ ' + P("tr_add_ex") + "</button></div>" +
      '<div class="actions" style="margin-top:16px">' + (i > 0 ? '<button type="button" class="btn ghost small" data-act="tr-up" data-i="' + i + '">↑ ' + P("svc_up") + "</button>" : "") +
      '<button type="button" class="btn danger small" data-act="tr-del" data-i="' + i + '">' + P("tr_del") + "</button></div></section>";
  }
  if (list.length) h += '<div class="actions"><button type="button" class="btn" data-act="tr-new">+ ' + P("tr_new") + "</button></div>";
  return h;
}

/* ---------- CLIENTAS ---------- */
/* ---------- TARJETA DE SELLOS ---------- */
function loyMeta() { return Math.min(20, Math.max(2, parseInt(S.cfg.fidelidad.meta, 10) || 10)); }
function newCardCode() {
  var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "", rnd = new Uint8Array(8);
  (window.crypto || window.msCrypto).getRandomValues(rnd);
  for (var i = 0; i < 8; i++) out += abc[rnd[i] % abc.length];
  return out;
}
function siteBase() { return location.origin + location.pathname.replace(/panel\.html$/, ""); }
function cardLink(c) { return siteBase() + "#tarjeta=" + c.tarjeta.id + "&n=" + encodeURIComponent((c.nombre || "").split(" ")[0]); }
function cardWaHref(c) {
  var txt = P("loy_wa_msg").replace("{n}", (c.nombre || "").split(" ")[0]) + "\n" + cardLink(c);
  var num = String(c.tel || "").replace(/[^0-9]/g, "");
  return "https://wa.me/" + num + "?text=" + encodeURIComponent(txt);
}
function viewLoyalty() {
  var f = S.cfg.fidelidad;
  var langs = S.cfg.marca.idiomas && S.cfg.marca.idiomas.length ? S.cfg.marca.idiomas : ["es"];
  var h = '<section class="card"><h2>🎁 ' + P("loy_h") + "</h2><p>" + P("loy_p") + "</p>" +
    '<div class="actions"><button type="button" class="btn' + (f.activa ? " ghost" : "") + '" data-act="loy-on">' + P(f.activa ? "loy_off" : "loy_on") + "</button></div>";
  if (f.activa) {
    h += '<div class="field"><label>' + P("loy_meta") + '</label><input type="number" min="2" max="20" inputmode="numeric" data-path="fidelidad.meta" value="' + esc(f.meta) + '"></div>';
    for (var l = 0; l < langs.length; l++) h += '<div class="field"><label>' + P("loy_prize") + " (" + langs[l].toUpperCase() + ')</label><input type="text" placeholder="' + esc(P("loy_prize_ph")) + '" data-path="fidelidad.premio.' + langs[l] + '" value="' + esc(f.premio[langs[l]] || "") + '"></div>';
    for (var l2 = 0; l2 < langs.length; l2++) h += '<div class="field"><label>' + P("loy_rule") + " (" + langs[l2].toUpperCase() + ')</label><input type="text" placeholder="' + esc(P("loy_rule_ph")) + '" data-path="fidelidad.regla.' + langs[l2] + '" value="' + esc(f.regla[langs[l2]] || "") + '"></div>';
    h += '<p class="empty">' + P("loy_how") + "</p>";
  }
  return h + "</section>";
}
function loyClientHtml(c) {
  if (!S.cfg.fidelidad.activa) return "";
  if (!c.tarjeta) return '<div class="actions"><button type="button" class="btn ghost small" data-act="loy-create" data-id="' + c.id + '">🎁 ' + P("loy_create") + "</button></div>";
  var meta = loyMeta(), s = Math.min(c.tarjeta.s || 0, meta), dots = "";
  for (var i = 0; i < meta; i++) dots += '<span class="ldot' + (i < s ? " on" : "") + '"></span>';
  return '<div class="loy-box"><div class="loy-row"><strong>🎁 ' + s + " / " + meta + "</strong>" + (c.tarjeta.c ? '<span class="bk-meta">' + P("loy_count") + ": " + c.tarjeta.c + "</span>" : "") + '</div><div class="ldots">' + dots + "</div>" +
    '<div class="actions"><button type="button" class="btn small" data-act="loy-plus" data-id="' + c.id + '">+1 ' + P("loy_stamp") + "</button>" +
    '<button type="button" class="btn ghost small" data-act="loy-minus" data-id="' + c.id + '">−1</button>' +
    (s >= meta ? '<button type="button" class="btn gold small" data-act="loy-redeem" data-id="' + c.id + '">' + P("loy_redeem") + "</button>" : "") +
    '<a class="btn ghost small" target="_blank" rel="noopener" href="' + esc(cardWaHref(c)) + '">' + P("loy_send") + "</a></div></div>";
}
function refreshClientList() { var el = document.getElementById("c-list"); if (el) el.innerHTML = clientListHtml(); else render(); }

function viewClients() {
  var h = viewLoyalty() + '<section class="card"><h2>' + P("cl_h") + "</h2><p>" + P("cl_p") + "</p>";
  var ed = editingClient ? (editingClient === "new" ? { id: "new", nombre: "", tel: "", alergias: "", objetivos: "", notas: "" } : findClient(editingClient)) : null;
  if (ed) {
    h += '<div class="svc-item"><div class="row2"><div class="field"><label for="c-name">' + P("cl_name") + '</label><input type="text" id="c-name" value="' + esc(ed.nombre) + '"></div>' +
      '<div class="field"><label for="c-tel">' + P("cl_phone") + '</label><input type="tel" id="c-tel" value="' + esc(ed.tel) + '"></div></div>' +
      '<div class="field"><label for="c-all">' + P("cl_allergy") + '</label><input type="text" id="c-all" value="' + esc(ed.alergias) + '"></div>' +
      '<div class="field"><label for="c-goals">' + P("cl_goals") + '</label><input type="text" id="c-goals" value="' + esc(ed.objetivos) + '"></div>' +
      '<div class="field"><label for="c-notes">' + P("cl_notes") + '</label><textarea id="c-notes">' + esc(ed.notas) + "</textarea></div>" +
      '<div class="actions"><button type="button" class="btn" data-act="cl-save">' + P("cl_save") + '</button><button type="button" class="btn ghost" data-act="cl-close">' + P("btn_cancel") + "</button></div></div>";
  } else {
    h += '<div class="actions"><button type="button" class="btn" data-act="cl-new">+ ' + P("cl_add") + "</button></div>";
  }
  if (S.clientas.length) {
    h += '<div class="field"><input type="search" id="c-search" placeholder="' + esc(P("cl_search")) + '" value="' + esc(clientSearch) + '"></div><div id="c-list">' + clientListHtml() + "</div>";
  } else if (!ed) {
    h += '<p class="empty">' + P("cl_empty") + "</p>";
  }
  return h + "</section>";
}
function clientListHtml() {
  var q = clientSearch.trim().toLowerCase();
  var list = S.clientas.filter(function (c) { return !q || String(c.nombre).toLowerCase().indexOf(q) >= 0; })
    .sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre)); });
  var h = "";
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    h += '<div class="bk"><div class="bk-top"><span class="bk-name">' + esc(c.nombre) + "</span>" + (c.tel ? '<span class="bk-meta">' + esc(c.tel) + "</span>" : "") + "</div>" +
      (c.alergias ? '<div class="alert">⚠ ' + P("cl_allergy_alert") + ": " + esc(c.alergias) + "</div>" : "") +
      (c.objetivos ? '<div class="bk-meta"><strong>' + P("cl_goals") + ":</strong> " + esc(c.objetivos) + "</div>" : "") +
      (c.notas ? '<div class="bk-meta" style="white-space:pre-line">' + esc(c.notas) + "</div>" : "") +
      loyClientHtml(c) +
      '<div class="actions"><button type="button" class="btn ghost small" data-act="cl-edit" data-id="' + c.id + '">' + P("cl_edit") + '</button>' +
      '<button type="button" class="btn danger small" data-act="cl-del" data-id="' + c.id + '">' + P("cl_remove") + "</button></div></div>";
  }
  return h;
}
function findClient(id) { for (var i = 0; i < S.clientas.length; i++) if (S.clientas[i].id === id) return S.clientas[i]; return null; }

/* ---------- MI PÁGINA ---------- */
function inputField(label, path, type) {
  return '<div class="field"><label>' + esc(label) + '</label><input type="' + (type || "text") + '" data-path="' + path + '" value="' + esc(getPath(S.cfg, path)) + '"></div>';
}
function viewPage() {
  var m = S.cfg.marca;
  var langs = m.idiomas && m.idiomas.length ? m.idiomas : ["es"];
  var h = '<section class="card"><h2>' + P("brand_h") + "</h2>" +
    inputField(P("b_name"), "marca.nombre") +
    '<div class="row2">' + inputField(P("b_short"), "marca.nombreCorto") + inputField(P("b_ini"), "marca.iniciales") + "</div>" +
    inputField(P("b_ig"), "marca.instagram") + "</section>";

  h += '<section class="card"><h2>' + P("theme_h") + "</h2><p>" + P("theme_p") + '</p><div class="themes">';
  for (var ti = 0; ti < TEMA_ORDEN.length; ti++) {
    var tk = TEMA_ORDEN[ti], tm = TEMAS[tk];
    h += '<button type="button" class="theme-btn" data-tema-pick="' + tk + '" aria-pressed="' + (temaActual() === tk) + '">' +
      '<span class="theme-sw" style="background:linear-gradient(135deg,' + tm.muestra[0] + "," + tm.muestra[1] + ');border-color:' + tm.muestra[2] + ';color:' + tm.icono.tinta + '">' + esc(m.iniciales || "Aa") + "</span>" +
      '<span class="theme-name">' + esc(P("theme_" + tk)) + "</span></button>";
  }
  h += "</div></section>";

  h += '<section class="card"><h2>' + P("langs_h") + "</h2><p>" + P("langs_p") + '</p><div class="checks">';
  for (var i = 0; i < PLANGS.length; i++) {
    h += '<label class="check"><input type="checkbox" data-plang-on="' + PLANGS[i] + '"' + (langs.indexOf(PLANGS[i]) >= 0 ? " checked" : "") + ">" + esc(P18N[PLANGS[i]] ? { es: "Español", en: "English", pt: "Português" }[PLANGS[i]] : PLANGS[i]) + "</label>";
  }
  h += '</div><div class="field"><label for="first-lang">' + P("lang_first") + '</label><select id="first-lang">';
  for (var j = 0; j < langs.length; j++) h += '<option value="' + langs[j] + '"' + (m.idiomaInicial === langs[j] ? " selected" : "") + ">" + { es: "Español", en: "English", pt: "Português" }[langs[j]] + "</option>";
  h += "</select></div></section>";

  h += '<section class="card"><h2>' + P("texts_h") + "</h2><p>" + P("texts_p") + "</p>";
  for (var k = 0; k < langs.length; k++) {
    h += inputField(P("b_roles") + " · " + langs[k].toUpperCase(), "marca.roles." + langs[k]) +
      inputField(P("b_phrase") + " · " + langs[k].toUpperCase(), "marca.frase." + langs[k]);
  }
  h += "</section>";

  h += '<section class="card"><h2>' + P("contact_h") + "</h2>" + inputField(P("c_wa"), "contacto.whatsapp", "tel");
  var fields = [["c_place", "lugar"], ["c_pay", "pago"], ["c_dep", "deposito"]];
  for (var f = 0; f < fields.length; f++) {
    for (var l = 0; l < langs.length; l++) h += inputField(P(fields[f][0]) + " · " + langs[l].toUpperCase(), "contacto." + fields[f][1] + "." + langs[l]);
  }
  return h + "</section>";
}

/* ---------- PUBLICAR ---------- */
function viewPublish() {
  var g = S.gh || {};
  var h = '<section class="card"><h2>' + P("pub_h") + "</h2><p>" + P("pub_p") + "</p>" +
    '<div class="actions"><button type="button" class="btn gold" data-act="publish">' + P("publish_now") + '</button><a class="btn ghost" href="./" target="_blank" rel="noopener">' + P("open_page") + "</a></div>" +
    '<p class="msg" id="pub-msg"></p><p class="hint">' + P("last_pub") + ": " + (S.lastPub ? esc(new Date(S.lastPub).toLocaleString(P("months_locale"))) : P("never")) + "</p></section>";

  h += '<section class="card"><h2>' + P("gh_h") + "</h2><p>" + P("gh_p") + "</p>" +
    '<div class="row2"><div class="field"><label for="g-owner">' + P("gh_user") + '</label><input type="text" id="g-owner" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + esc(g.owner || guessOwner()) + '"></div>' +
    '<div class="field"><label for="g-repo">' + P("gh_repo") + '</label><input type="text" id="g-repo" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + esc(g.repo || guessRepo()) + '"></div></div>' +
    '<div class="row2"><div class="field"><label for="g-branch">' + P("gh_branch") + '</label><input type="text" id="g-branch" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + esc(g.branch || "main") + '"></div>' +
    '<div class="field"><label for="g-token">' + P("gh_token") + '</label><input type="password" id="g-token" autocomplete="off" value="' + esc(g.token || "") + '"></div></div>' +
    '<div class="actions"><button type="button" class="btn" data-act="gh-save">' + P("gh_save") + '</button><button type="button" class="btn ghost" data-act="gh-test">' + P("gh_test") + '</button></div><p class="msg" id="gh-msg"></p></section>';

  h += '<section class="card"><h2>' + P("sync_h") + "</h2><p>" + P("sync_p") + '</p><div class="actions"><button type="button" class="btn ghost" data-act="sync">' + P("sync_btn") + "</button></div></section>";

  h += '<section class="card"><h2>' + P("backup_h") + "</h2><p>" + P("backup_p") + "</p>" +
    '<div class="actions"><button type="button" class="btn" data-act="backup">' + P("backup_btn") + '</button><button type="button" class="btn ghost" data-act="restore">' + P("restore_btn") + "</button></div>" +
    '<input type="file" id="restore-file" accept="application/json,.json" hidden></section>';
  return h;
}
/* En usuario.github.io/repositorio/panel.html se adivina el usuario y el repositorio. */
function guessOwner() {
  var m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
  return m ? m[1] : "";
}
function guessRepo() {
  if (!guessOwner()) return "";
  var parts = location.pathname.split("/").filter(Boolean);
  if (parts.length && parts[parts.length - 1].indexOf(".") >= 0) parts.pop();
  return parts.length ? parts[0] : location.hostname;
}

function publicData() {
  var tk = todayKey();
  var cfg = clone(S.cfg);
  var bloqueos = {};
  for (var k in cfg.bloqueos) if (k >= tk && cfg.bloqueos[k].length) bloqueos[k] = cfg.bloqueos[k];
  var ocupados = {};
  for (var i = 0; i < S.reservas.length; i++) {
    var r = S.reservas[i];
    if (r.estado === "confirmed" && r.fecha >= tk) {
      if (!ocupados[r.fecha]) ocupados[r.fecha] = [];
      if (ocupados[r.fecha].indexOf(r.bloque) < 0) ocupados[r.fecha].push(r.bloque);
    }
  }
  var entrenos = [];
  for (var e = 0; e < (cfg.entrenos || []).length; e++) {
    var r0 = cfg.entrenos[e] || {};
    var items = (r0.ejercicios || []).filter(function (it) { return exByIdP(it.id); }).map(function (it) {
      return { id: it.id, series: Math.max(1, parseInt(it.series, 10) || 1), reps: Math.max(1, parseInt(it.reps, 10) || 1), tipo: it.tipo === "seg" ? "seg" : "reps", lado: !!it.lado };
    });
    if (items.length) entrenos.push({ id: String(r0.id || "r" + e), nombre: r0.nombre || {}, dias: (r0.dias || []).map(Number), ejercicios: items });
  }
  var categorias = (cfg.categorias || []).map(function (c) {
    var svs = (c.servicios || []).map(function (sv) { var o = clone(sv); var mm = parseInt(o.min, 10); if (mm > 0) { o.min = mm; o.duracion = fmtDur(mm); } return o; });
    return { id: c.id, tipo: c.tipo, nombre: c.nombre || {}, servicios: svs };
  });
  var servicios = { manicura: [], entrenamiento: [] };
  categorias.forEach(function (c) { if (servicios[c.tipo]) servicios[c.tipo] = servicios[c.tipo].concat(c.servicios); });
  var fotos = (cfg.fotos || []).map(function (f) { return { f: f.f, t: String(f.t || "").slice(0, 80) }; });
  var tarjetas = {};
  for (var q = 0; q < S.clientas.length; q++) { var tj = S.clientas[q].tarjeta; if (tj && tj.id) tarjetas[tj.id] = { s: tj.s || 0, c: tj.c || 0 }; }
  var fid = cfg.fidelidad || {};
  var fidelidad = { activa: !!fid.activa, meta: loyMeta(), premio: fid.premio || {}, regla: fid.regla || {} };
  return { version: 2, actualizado: new Date().toISOString(), marca: cfg.marca, contacto: cfg.contacto, categorias: categorias, servicios: servicios, fidelidad: fidelidad, tarjetas: tarjetas, fotos: fotos, horario: cfg.horario, bloqueos: bloqueos, ocupados: ocupados, entrenos: entrenos };
}
function manifestFor(m) {
  var name = m.nombre || "App";
  var tm = TEMAS[TEMAS[m.tema] ? m.tema : "esmeralda"];
  return JSON.stringify({
    name: name, short_name: (m.nombreCorto && name.length > 14) ? m.nombreCorto : name,
    description: (m.roles && (m.roles.es || m.roles.pt || m.roles.en)) || "Citas · Bookings · Agendamentos",
    id: "./", start_url: "./", scope: "./", display: "standalone",
    background_color: tm.fondo, theme_color: tm.barra,
    icons: [
      { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ]
  }, null, 2) + "\n";
}
function iconBase64(size, initials, tema) {
  var ic = TEMAS[TEMAS[tema] ? tema : "esmeralda"].icono;
  var c = document.createElement("canvas"); c.width = size; c.height = size;
  var x = c.getContext("2d");
  x.fillStyle = ic.bg; x.fillRect(0, 0, size, size);
  var r = size * 0.36, mid = size / 2;
  x.strokeStyle = ic.aro; x.lineWidth = Math.max(2, size / 64);
  x.beginPath(); x.arc(mid, mid, r, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = ic.aro2; x.lineWidth = Math.max(1, size / 160);
  x.beginPath(); x.arc(mid, mid, r + size * 0.035, 0, Math.PI * 2); x.stroke();
  x.fillStyle = ic.tinta; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = Math.round(size * 0.27) + 'px "Marcellus", Georgia, serif';
  x.fillText(initials, mid, mid + size * 0.01);
  return c.toDataURL("image/png").split(",")[1];
}
function b64utf8(str) {
  var bytes = new TextEncoder().encode(str), bin = "";
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function ghFetch(path, opts) {
  var g = S.gh;
  opts = opts || {};
  opts.headers = { "Accept": "application/vnd.github+json", "Authorization": "Bearer " + g.token, "X-GitHub-Api-Version": "2022-11-28" };
  if (opts.body) opts.headers["Content-Type"] = "application/json";
  return fetch("https://api.github.com/repos/" + encodeURIComponent(g.owner) + "/" + encodeURIComponent(g.repo) + path, opts);
}
function ghError(status) {
  if (status === 401 || status === 403) return P("err_401");
  if (status === 404) return P("err_404");
  if (!status) return P("err_net");
  return P("pub_err") + " (" + status + ")";
}
function putFile(path, b64, message) {
  var branch = S.gh.branch || "main";
  return ghFetch("/contents/" + path + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(), { cache: "no-store" }).then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) throw { status: r.status };
    return r.json();
  }).then(function (cur) {
    var body = { message: message, content: b64, branch: branch };
    if (cur && cur.sha) body.sha = cur.sha;
    return ghFetch("/contents/" + path, { method: "PUT", body: JSON.stringify(body) });
  }).then(function (r) {
    if (!r.ok) throw { status: r.status };
    return r.json();
  });
}
/* ---------- FOTOS de trabajos ----------
   Se reducen en el teléfono (máx. 1280 px, JPG) y se suben a la carpeta fotos/ del repositorio. */
var MAX_FOTOS = 60, phThumbs = {}, phBusy = false;
function shrinkImage(file) {
  return new Promise(function (res, rej) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1280 / Math.max(w, h));
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = function () { URL.revokeObjectURL(url); rej({ bad: true }); };
    img.src = url;
  });
}
function deleteFile(path) {
  var branch = S.gh.branch || "main";
  return ghFetch("/contents/" + path + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(), { cache: "no-store" }).then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) throw { status: r.status };
    return r.json();
  }).then(function (cur) {
    if (!cur || !cur.sha) return null;
    return ghFetch("/contents/" + path, { method: "DELETE", body: JSON.stringify({ message: "Borrar foto", sha: cur.sha, branch: branch }) }).then(function (r) { if (!r.ok && r.status !== 404) throw { status: r.status }; });
  });
}
function phMsg(txt, cls) { var el = document.getElementById("ph-msg"); if (el) { el.className = "msg" + (cls ? " " + cls : ""); el.textContent = txt; } }
function uploadPhotos(files) {
  if (phBusy || !files || !files.length) return;
  if (!ghReady()) { toast(P("ph_need_gh")); return; }
  var list = Array.prototype.slice.call(files, 0, Math.max(0, MAX_FOTOS - S.cfg.fotos.length));
  if (!list.length) { phMsg(P("ph_max"), "err"); return; }
  phBusy = true;
  var done = 0, chain = Promise.resolve();
  list.forEach(function (file, i) {
    chain = chain.then(function () {
      phMsg(P("ph_working").replace("{i}", i + 1).replace("{n}", list.length));
      return shrinkImage(file).then(function (dataUrl) {
        var name = "fotos/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6) + ".jpg";
        return putFile(name, dataUrl.split(",")[1], "Subir foto").then(function () {
          phThumbs[name] = dataUrl;
          S.cfg.fotos.unshift({ f: name, t: "" });
          done++;
        });
      });
    });
  });
  chain.then(function () {
    phBusy = false; changed(); render(); phMsg(P("ph_done").replace("{n}", done), "ok"); publish();
  }).catch(function (e) {
    phBusy = false; if (done) { changed(); render(); }
    phMsg(e && e.bad ? P("ph_bad") : ghError(e && e.status), "err");
  });
}
function viewPhotos() {
  var h = '<section class="card"><h2>📷 ' + P("ph_h") + "</h2><p>" + P("ph_p") + "</p>";
  if (!ghReady()) return h + '<p class="msg err">' + P("ph_need_gh") + '</p><div class="actions"><button type="button" class="btn" data-tab="publish">' + P("tab_publish") + "</button></div></section>";
  h += '<label class="btn" style="cursor:pointer;margin-top:10px">+ ' + P("ph_add") + '<input type="file" id="ph-input" accept="image/*" multiple hidden></label>' +
    '<p class="msg" id="ph-msg" aria-live="polite"></p><p class="hint">' + P("ph_count").replace("{n}", S.cfg.fotos.length).replace("{m}", MAX_FOTOS) + "</p></section>";
  if (!S.cfg.fotos.length) return h + '<section class="card"><p class="empty">' + P("ph_empty") + "</p></section>";
  h += '<section class="card"><div class="ph-grid">';
  var base = siteBase();
  for (var i = 0; i < S.cfg.fotos.length; i++) {
    var f = S.cfg.fotos[i];
    h += '<div class="ph-item"><img loading="lazy" alt="" src="' + esc(phThumbs[f.f] || base + f.f) + '">' +
      '<input type="text" maxlength="80" placeholder="' + esc(P("ph_caption")) + '" data-path="fotos.' + i + '.t" value="' + esc(f.t || "") + '">' +
      '<div class="actions">' + (i > 0 ? '<button type="button" class="btn ghost small" data-act="ph-up" data-i="' + i + '">↑</button>' : "") +
      '<button type="button" class="btn danger small" data-act="ph-del" data-i="' + i + '">' + P("ph_del") + "</button></div></div>";
  }
  return h + "</div></section>";
}
function ghReady() { var g = S.gh || {}; return g.owner && g.repo && g.token; }
var publishing = false;
function publish() {
  if (publishing) return;
  if (!ghReady()) { toast(P("gh_missing")); S.tab = "publish"; persist(); render(); return; }
  publishing = true;
  toast(P("pub_working"));
  var msgEl = document.getElementById("pub-msg");
  if (msgEl) { msgEl.className = "msg"; msgEl.textContent = P("pub_working"); }
  var data = publicData();
  var m = S.cfg.marca;
  var ini = (m.iniciales || "").trim().slice(0, 3) || "··";
  var tema = temaActual();
  var iconKey = ini + "|" + tema;
  var manKey = (m.nombre || "") + "|" + (m.nombreCorto || "") + "|" + tema;
  var steps = [
    function () { return putFile("datos.json", b64utf8(JSON.stringify(data, null, 2) + "\n"), "Actualizar datos desde el panel"); }
  ];
  if (S.lastManifestName !== manKey) {
    steps.push(function () { return putFile("manifest.webmanifest", b64utf8(manifestFor(m)), "Actualizar nombre de la app"); });
  }
  if (S.lastIcon !== iconKey) {
    steps.push(function () {
      var ready = document.fonts && document.fonts.load ? document.fonts.load('100px "Marcellus"') : Promise.resolve();
      return ready.catch(function () {}).then(function () { return putFile("icon-192.png", iconBase64(192, ini, tema), "Actualizar icono"); });
    });
    steps.push(function () { return putFile("icon-512.png", iconBase64(512, ini, tema), "Actualizar icono"); });
  }
  var chain = Promise.resolve();
  steps.forEach(function (s) { chain = chain.then(s); });
  chain.then(function () {
    S.dirty = false;
    S.lastPub = new Date().toISOString();
    S.lastIcon = iconKey;
    S.lastManifestName = manKey;
    persist();
    publishing = false;
    render();
    toast(P("pub_done"));
    var el = document.getElementById("pub-msg");
    if (el) { el.className = "msg ok"; el.textContent = P("pub_done"); }
  }).catch(function (e) {
    publishing = false;
    var txt = ghError(e && e.status);
    toast(txt);
    var el = document.getElementById("pub-msg");
    if (el) { el.className = "msg err"; el.textContent = txt; }
  });
}

/* ---------- eventos ---------- */
function afterRender() {
  var search = document.getElementById("c-search");
  if (search) search.addEventListener("input", function () { clientSearch = this.value; document.getElementById("c-list").innerHTML = clientListHtml(); });
  var file = document.getElementById("restore-file");
  if (file) file.addEventListener("change", restoreFromFile);
}

document.addEventListener("click", function (e) {
  var t = e.target.closest("[data-plang],[data-tab],[data-tema-pick],[data-act]");
  if (!t) return;
  if (t.hasAttribute("data-plang")) { lang = t.getAttribute("data-plang"); S.lang = lang; persist(); render(); return; }
  if (t.hasAttribute("data-tema-pick")) { S.cfg.marca.tema = t.getAttribute("data-tema-pick"); changed(); render(); return; }
  if (t.hasAttribute("data-tab")) { S.tab = t.getAttribute("data-tab"); editingClient = null; persist(); render(); window.scrollTo(0, 0); return; }
  var act = t.getAttribute("data-act");
  var id = t.getAttribute("data-id");
  var r;
  switch (act) {
    case "publish": publish(); break;
    case "reload": location.reload(); break;
    case "paste": {
      var txt = document.getElementById("paste-box").value;
      var b = parseMessage(txt);
      var el = document.getElementById("paste-msg");
      if (!b) { el.className = "msg err"; el.textContent = P("paste_err"); break; }
      b.tel = ""; b.nota = "";
      addBooking(b, "paste-msg");
      break;
    }
    case "add-booking": {
      var fecha = document.getElementById("m-date").value;
      var nombre = document.getElementById("m-name").value.trim();
      var sv = document.getElementById("m-svc").value.split("|");
      var bloque;
      if (horasSueltas(S.cfg.horario)) {
        var ini = hm2m(document.getElementById("m-time").value);
        bloque = ini === null ? "" : m2hm(ini) + "-" + m2hm(Math.min(1439, ini + svcMinutes(svcByName(sv[0], sv[1] || ""))));
      } else bloque = document.getElementById("m-slot").value;
      var el2 = document.getElementById("manual-msg");
      if (!fecha || !nombre || !bloque) { el2.className = "msg err"; el2.textContent = P("need_date_name"); break; }
      addBooking({ fecha: fecha, bloque: bloque, cat: sv[0], svc: sv[1] || "", nombre: nombre, tel: document.getElementById("m-tel").value.trim(), nota: document.getElementById("m-note").value.trim() }, "manual-msg");
      break;
    }
    case "confirm":
      r = findBooking(id); if (!r) break;
      var other = clashes(r).some(function (o) { return o.estado === "confirmed"; });
      if (other && !window.confirm(P("conflict_taken"))) break;
      if (isBlocked(r.fecha, r.bloque) && !window.confirm(P("conflict_blocked"))) break;
      r.estado = "confirmed"; changed(); render(); break;
    case "cancel": r = findBooking(id); if (r) { var was = r.estado; r.estado = "cancelled"; if (was === "confirmed") changed(); else persist(); render(); } break;
    case "reopen": r = findBooking(id); if (r) { r.estado = "pending"; persist(); render(); } break;
    case "delete":
      r = findBooking(id);
      if (r && window.confirm(P("del_q"))) {
        var wasC = r.estado === "confirmed";
        S.reservas = S.reservas.filter(function (o) { return o.id !== id; });
        if (wasC) changed(); else persist();
        render();
      }
      break;
    case "toggle-past": showPast = !showPast; render(); break;
    case "block": {
      var d = document.getElementById("b-date").value;
      var all = document.getElementById("b-all").checked;
      var picks = Array.prototype.map.call(document.querySelectorAll("[data-bslot]:checked"), function (x) { return x.getAttribute("data-bslot"); });
      var bf = document.getElementById("b-from"), bt = document.getElementById("b-to");
      if (bf && bf.value && bt && bt.value && hm2m(bt.value) > hm2m(bf.value)) picks = [m2hm(hm2m(bf.value)) + "-" + m2hm(hm2m(bt.value))];
      var bm = document.getElementById("block-msg");
      if (!d || (!all && !picks.length)) { bm.className = "msg err"; bm.textContent = P("block_need"); break; }
      var cur = S.cfg.bloqueos[d] || [];
      S.cfg.bloqueos[d] = all ? ["all"] : (cur.indexOf("all") >= 0 ? cur : cur.concat(picks.filter(function (p) { return cur.indexOf(p) < 0; })));
      var why = document.getElementById("b-reason").value.trim();
      if (!S.motivos) S.motivos = {};
      if (why) S.motivos[d] = why;
      changed(); render(); break;
    }
    case "ph-up": { var pi = +t.getAttribute("data-i"), F = S.cfg.fotos, tf = F[pi - 1]; F[pi - 1] = F[pi]; F[pi] = tf; changed(); render(); break; }
    case "ph-del": {
      var di = +t.getAttribute("data-i"), ft = S.cfg.fotos[di];
      if (!ft || !window.confirm(P("ph_del_q"))) break;
      toast(P("ph_deleting"));
      deleteFile(ft.f).catch(function () {}).then(function () {
        var k = S.cfg.fotos.indexOf(ft); if (k >= 0) S.cfg.fotos.splice(k, 1);
        changed(); render(); publish();
      });
      break;
    }
    case "mode": S.cfg.horario.modo = t.getAttribute("data-mode"); if (!S.cfg.horario.abre) S.cfg.horario.abre = "10:00"; if (!S.cfg.horario.cierra) S.cfg.horario.cierra = "19:00"; changed(); render(); break;
    case "ag-day": agendaDay = t.getAttribute("data-date"); render(); break;
    case "ag-week": { var base = new Date((agendaDay || todayKey()) + "T12:00:00"); base.setDate(base.getDate() + 7 * +t.getAttribute("data-dir")); agendaDay = keyOf(base); render(); break; }
    case "ag-today": agendaDay = todayKey(); render(); break;
    case "unblock": { var dd = t.getAttribute("data-date"); delete S.cfg.bloqueos[dd]; if (S.motivos) delete S.motivos[dd]; changed(); render(); break; }
    case "svc-add": S.cfg.categorias[+t.getAttribute("data-ci")].servicios.push({ nombre: { es: "", en: "", pt: "" }, precio: "", duracion: "" }); changed(); render(); break;
    case "svc-del": S.cfg.categorias[+t.getAttribute("data-ci")].servicios.splice(+t.getAttribute("data-i"), 1); changed(); render(); break;
    case "svc-up": {
      var lst = S.cfg.categorias[+t.getAttribute("data-ci")].servicios, i = +t.getAttribute("data-i");
      var tmp = lst[i - 1]; lst[i - 1] = lst[i]; lst[i] = tmp; changed(); render(); break;
    }
    case "cat-add": {
      var tp = document.getElementById("cat-new").value;
      S.cfg.categorias.push({ id: tp + "-" + uid().slice(-4), tipo: tp, nombre: {}, servicios: [] }); changed(); render(); break;
    }
    case "cat-del": {
      var ci = +t.getAttribute("data-ci");
      if (S.cfg.categorias.length <= 1) { toast(P("cat_last")); break; }
      if (window.confirm(P("cat_del_q"))) { S.cfg.categorias.splice(ci, 1); changed(); render(); }
      break;
    }
    case "cat-up": { var cu = +t.getAttribute("data-ci"), CL = S.cfg.categorias, tmpC = CL[cu - 1]; CL[cu - 1] = CL[cu]; CL[cu] = tmpC; changed(); render(); break; }
    case "loy-create": { var lc = findClient(id); if (lc) { lc.tarjeta = { id: newCardCode(), s: 0, c: 0 }; changed(); render(); } break; }
    case "loy-plus": case "loy-minus": {
      var lp = findClient(id); if (!lp || !lp.tarjeta) break;
      var meta = loyMeta();
      lp.tarjeta.s = Math.max(0, Math.min(meta, (lp.tarjeta.s || 0) + (act === "loy-plus" ? 1 : -1)));
      changed(); refreshClientList(); toast(P(act === "loy-plus" ? "loy_added" : "loy_removed") + " · " + lp.tarjeta.s + "/" + meta); break;
    }
    case "loy-redeem": {
      var lr = findClient(id); if (!lr || !lr.tarjeta) break;
      if (!window.confirm(P("loy_redeem_q"))) break;
      lr.tarjeta.s = 0; lr.tarjeta.c = (lr.tarjeta.c || 0) + 1; changed(); refreshClientList(); toast(P("loy_redeemed")); break;
    }
    case "tr-sample": S.cfg.entrenos = clone(RUTINAS_EJEMPLO); changed(); render(); break;
    case "tr-new": S.cfg.entrenos.push({ id: uid(), nombre: { es: "", en: "", pt: "" }, dias: [], ejercicios: [newItem(EXERCISES[0].id)] }); changed(); render(); break;
    case "tr-del": if (window.confirm(P("tr_del_q"))) { S.cfg.entrenos.splice(+t.getAttribute("data-i"), 1); changed(); render(); } break;
    case "tr-up": { var ri = +t.getAttribute("data-i"), L = S.cfg.entrenos, tmpR = L[ri - 1]; L[ri - 1] = L[ri]; L[ri] = tmpR; changed(); render(); break; }
    case "tr-ex-add": S.cfg.entrenos[+t.getAttribute("data-i")].ejercicios.push(newItem(EXERCISES[0].id)); changed(); render(); break;
    case "tr-ex-del": S.cfg.entrenos[+t.getAttribute("data-i")].ejercicios.splice(+t.getAttribute("data-j"), 1); changed(); render(); break;
    case "tr-ex-up": { var EL = S.cfg.entrenos[+t.getAttribute("data-i")].ejercicios, ej = +t.getAttribute("data-j"), tmpE = EL[ej - 1]; EL[ej - 1] = EL[ej]; EL[ej] = tmpE; changed(); render(); break; }
    case "cl-new": editingClient = "new"; render(); break;
    case "loy-on": S.cfg.fidelidad.activa = !S.cfg.fidelidad.activa; changed(); render(); break;
    case "cl-edit": editingClient = id; render(); window.scrollTo(0, 0); break;
    case "cl-close": editingClient = null; render(); break;
    case "cl-save": {
      var obj = { nombre: document.getElementById("c-name").value.trim(), tel: document.getElementById("c-tel").value.trim(), alergias: document.getElementById("c-all").value.trim(), objetivos: document.getElementById("c-goals").value.trim(), notas: document.getElementById("c-notes").value.trim() };
      if (!obj.nombre) break;
      if (editingClient === "new") { obj.id = uid(); S.clientas.push(obj); }
      else { var c = findClient(editingClient); if (c) for (var k in obj) c[k] = obj[k]; }
      editingClient = null; persist(); render(); toast(P("saved")); break;
    }
    case "cl-del": if (window.confirm(P("cl_del_q"))) { S.clientas = S.clientas.filter(function (c2) { return c2.id !== id; }); persist(); render(); } break;
    case "gh-save": case "gh-test": {
      S.gh = { owner: document.getElementById("g-owner").value.trim(), repo: document.getElementById("g-repo").value.trim(), branch: document.getElementById("g-branch").value.trim() || "main", token: document.getElementById("g-token").value.trim() };
      persist();
      var gm = document.getElementById("gh-msg");
      if (act === "gh-save") { gm.className = "msg ok"; gm.textContent = P("saved"); }
      if (!ghReady()) { gm.className = "msg err"; gm.textContent = P("gh_missing"); break; }
      if (act === "gh-test") {
        gm.className = "msg"; gm.textContent = "…";
        ghFetch("", { cache: "no-store" }).then(function (res) {
          if (!res.ok) throw { status: res.status };
          return res.json();
        }).then(function (j) {
          if (j.permissions && j.permissions.push === false) throw { status: 403 };
          gm.className = "msg ok"; gm.textContent = P("gh_ok");
        }).catch(function (er) { gm.className = "msg err"; gm.textContent = ghError(er && er.status); });
      }
      break;
    }
    case "sync":
      if (!window.confirm(P("sync_q"))) break;
      fetch("datos.json?v=" + Date.now(), { cache: "no-store" }).then(function (res) { if (!res.ok) throw { status: res.status }; return res.json(); })
        .then(function (d2) { S.cfg = mergeCfg(d2); S.dirty = false; persist(); render(); toast(P("sync_ok")); })
        .catch(function (er) { toast(ghError(er && er.status)); });
      break;
    case "backup": {
      var copy = clone(S); delete copy.gh;
      copy.tipo = "copia-panel";
      var blob = new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "copia-panel-" + todayKey() + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      break;
    }
    case "restore": document.getElementById("restore-file").click(); break;
  }
});

function restoreFromFile() {
  var f = this.files && this.files[0];
  if (!f) return;
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var d = JSON.parse(reader.result);
      if (d.tipo !== "copia-panel" || !d.cfg) throw new Error("x");
      if (!window.confirm(P("restore_q"))) return;
      var gh = S.gh;
      S = normalize(d);
      S.gh = gh;
      S.dirty = true;
      persist(); render(); toast(P("restore_ok"));
    } catch (e) { toast(P("restore_err")); }
  };
  reader.readAsText(f);
}

/* Campos de texto: se guardan mientras escribes, sin redibujar. */
document.addEventListener("input", function (e) {
  var t = e.target;
  if (t.hasAttribute("data-path")) {
    setPath(S.cfg, t.getAttribute("data-path"), t.value);
    if (t.getAttribute("data-path") === "marca.iniciales" || t.getAttribute("data-path").indexOf("marca.nombre") === 0) renderHeader();
    changed();
  }
});
document.addEventListener("change", function (e) {
  var t = e.target;
  if (t.id === "ph-input") { uploadPhotos(t.files); t.value = ""; return; }
  if (t.hasAttribute("data-rerender")) { render(); return; }
  if (t.hasAttribute("data-day")) {
    var d = +t.getAttribute("data-day"), dias = S.cfg.horario.dias;
    if (t.checked && dias.indexOf(d) < 0) dias.push(d);
    if (!t.checked) S.cfg.horario.dias = dias.filter(function (x) { return x !== d; });
    S.cfg.horario.dias.sort(); changed();
  } else if (t.hasAttribute("data-offer")) {
    var id = t.getAttribute("data-offer"), bl = S.cfg.horario.bloques;
    if (t.checked && bl.indexOf(id) < 0) bl.push(id);
    if (!t.checked) S.cfg.horario.bloques = bl.filter(function (x) { return x !== id; });
    S.cfg.horario.bloques = SLOTS.map(function (s) { return s.id; }).filter(function (x) { return S.cfg.horario.bloques.indexOf(x) >= 0; });
    changed();
  } else if (t.hasAttribute("data-plang-on")) {
    var l = t.getAttribute("data-plang-on"), m = S.cfg.marca;
    var list = (m.idiomas || []).slice();
    if (t.checked && list.indexOf(l) < 0) list.push(l);
    if (!t.checked) list = list.filter(function (x) { return x !== l; });
    if (!list.length) { t.checked = true; return; }
    m.idiomas = PLANGS.filter(function (x) { return list.indexOf(x) >= 0; });
    if (m.idiomas.indexOf(m.idiomaInicial) < 0) m.idiomaInicial = m.idiomas[0];
    changed(); render();
  } else if (t.hasAttribute("data-rday")) {
    var pr = t.getAttribute("data-rday").split("|"), rr = S.cfg.entrenos[+pr[0]], dd = +pr[1];
    rr.dias = (rr.dias || []).map(Number).filter(function (x) { return x !== dd; });
    if (t.checked) rr.dias.push(dd);
    changed();
  } else if (t.hasAttribute("data-rlado")) {
    var pl = t.getAttribute("data-rlado").split("|");
    S.cfg.entrenos[+pl[0]].ejercicios[+pl[1]].lado = t.checked;
    changed();
  } else if (t.tagName === "SELECT" && t.hasAttribute("data-path") && t.getAttribute("data-path").indexOf("entrenos.") === 0) {
    var path = t.getAttribute("data-path");
    setPath(S.cfg, path, t.value);
    if (/\.id$/.test(path)) {
      var parts = path.split(".");
      S.cfg.entrenos[+parts[1]].ejercicios[+parts[3]] = newItem(t.value);
    }
    changed(); render();
  } else if (t.id === "first-lang") {
    S.cfg.marca.idiomaInicial = t.value; changed();
  }
});

/* ---------- arranque ---------- */
function normalize(d) {
  return {
    v: 1,
    cfg: mergeCfg(d && d.cfg),
    motivos: (d && d.motivos) || {},
    reservas: (d && d.reservas) || [],
    clientas: (d && d.clientas) || [],
    gh: (d && d.gh) || {},
    dirty: !!(d && d.dirty),
    lastPub: (d && d.lastPub) || "",
    lastIcon: (d && d.lastIcon) || "",
    lastManifestName: (d && d.lastManifestName) || "",
    lang: (d && d.lang) || "",
    tab: (d && d.tab) || "agenda"
  };
}
/* Si el teléfono abrió una página vieja que no carga ejercicios.js,
   se carga aquí y se vuelve a dibujar el panel. */
function ensureLibrary(done) {
  if (typeof EXERCISES !== "undefined" && typeof CATEGORIAS !== "undefined") return;
  var sc = document.createElement("script");
  sc.src = "ejercicios.js?v=6";
  sc.onload = done;
  document.head.appendChild(sc);
}

(function start() {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  function go() {
    lang = S.lang || S.cfg.marca.idiomaInicial || "es";
    if (PLANGS.indexOf(lang) < 0) lang = "es";
    render();
    ensureLibrary(render);
  }
  if (saved) { S = normalize(saved); go(); return; }
  S = normalize(null);
  fetch("datos.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (d) {
        S.cfg = mergeCfg(d);
        var t0 = (d.marca && d.marca.tema) || "esmeralda";
        S.lastIcon = ((d.marca && d.marca.iniciales) || "") + "|" + t0;
        S.lastManifestName = ((d.marca && d.marca.nombre) || "") + "|" + ((d.marca && d.marca.nombreCorto) || "") + "|" + t0;
      }
      persist(); go();
    })
    .catch(function () { go(); });
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
}
