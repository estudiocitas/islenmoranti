/* Página de clientas. Lee datos.json (lo publica la profesional desde
   su panel) y muestra servicios, horarios, bloqueos y horas ocupadas.
   Funciona sin servidor propio: todo es estático y gratis. */
"use strict";

var LANGS = ["es", "en", "pt"];
var DEFAULT_DATA = {
  marca: { nombre: "", nombreCorto: "", iniciales: "", instagram: "", idiomas: ["es", "en", "pt"], idiomaInicial: "es", tema: "esmeralda", roles: {}, frase: {} },
  contacto: { whatsapp: "", lugar: {}, pago: {}, deposito: {} },
  servicios: { manicura: [], entrenamiento: [] },
  horario: { dias: [1, 2, 3, 4, 5, 6], bloques: ["08-10", "10-12", "12-14", "14-16", "16-18", "18-20"] },
  bloqueos: {},
  ocupados: {}
};
var DATA = DEFAULT_DATA;
var lang = "es";

/* Enlaza un evento solo si el elemento existe: si el teléfono tiene una
   página vieja guardada, no se rompe todo lo demás. */
function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
function byId(id) { return document.getElementById(id) || document.createElement("div"); }

/* ---------- Guardado local (puede fallar en algunos navegadores) ---------- */
var SITE = location.pathname.replace(/index\.html$/, "");
function store(key, val) { try { localStorage.setItem(key + ":" + SITE, JSON.stringify(val)); } catch (e) {} }
function load(key) { try { var v = localStorage.getItem(key + ":" + SITE); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function marca() { return DATA.marca || DEFAULT_DATA.marca; }
function shortName() { return marca().nombreCorto || marca().nombre || ""; }
function T(key) {
  var v = (I18N[lang] && I18N[lang][key]) || I18N.es[key] || key;
  if (typeof v !== "string") return v;
  return v.replace(/\{n\}/g, shortName()).replace(/\{full\}/g, marca().nombre || shortName());
}
/* Texto escrito por la profesional en varios idiomas: usa el idioma
   actual y, si está vacío, el primero que tenga algo. */
function tx(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  if (obj[lang]) return obj[lang];
  for (var i = 0; i < LANGS.length; i++) if (obj[LANGS[i]]) return obj[LANGS[i]];
  return "";
}
function activeLangs() {
  var list = (marca().idiomas || []).filter(function (l) { return LANGS.indexOf(l) >= 0; });
  return list.length ? list : ["es"];
}

/* ---------- Apariencia (tema de color, ver temas.css) ---------- */
var TEMAS = ["esmeralda", "rosa", "violeta", "claro", "noche"];
var TEMA_BARRA = { esmeralda: "#123325", rosa: "#5c1f36", violeta: "#34205c", claro: "#f3e9df", noche: "#0b0b0c" };
/* Colores de cada tema para las muestras del menú de la clienta. */
var TEMA_MUESTRA = {
  esmeralda: ["#123325", "#1f5a40", "#e6c36a"], rosa: ["#4a1730", "#a3446a", "#f0c0a0"],
  violeta: ["#22143f", "#5a3a94", "#e8c98a"], claro: ["#f6ece2", "#e7d3c0", "#84604a"], noche: ["#050505", "#222226", "#d4af5a"]
};
/* La clienta puede elegir sus propios colores; se guardan solo en su teléfono.
   Si no elige nada, se usan los que eligió la dueña en su panel. */
function temaDuena() { var t = marca().tema; return TEMAS.indexOf(t) >= 0 ? t : "esmeralda"; }
function temaCliente() { var t = load("tema-cliente"); return TEMAS.indexOf(t) >= 0 ? t : ""; }
function applyTheme() {
  var t = temaCliente() || temaDuena();
  document.documentElement.setAttribute("data-tema", t);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", TEMA_BARRA[t]);
}

function renderThemeMenu() {
  var menu = byId("theme-menu");
  var mine = temaCliente();
  var html = "<h4>" + esc(T("theme_title")) + "</h4>";
  var opts = [""].concat(TEMAS);
  for (var i = 0; i < opts.length; i++) {
    var k = opts[i];
    var show = k || temaDuena();
    var mu = TEMA_MUESTRA[show];
    var label = k ? T("theme_" + k) : T("theme_owner");
    var on = mine === k;
    html += '<button type="button" class="theme-opt" role="menuitemradio" aria-checked="' + on + '" data-tema-cli="' + k + '">' +
      '<span class="sw" style="background:linear-gradient(135deg,' + mu[0] + "," + mu[1] + ");border-color:" + mu[2] + '"></span>' +
      "<span>" + esc(label) + "</span>" + (on ? '<span class="ck">✓</span>' : "") + "</button>";
  }
  menu.innerHTML = html;
  var btns = menu.querySelectorAll("[data-tema-cli]");
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener("click", function () {
      var k = this.getAttribute("data-tema-cli");
      if (k) store("tema-cliente", k); else { try { localStorage.removeItem("tema-cliente:" + SITE); } catch (e) {} }
      applyTheme();
      renderThemeMenu();
      closeThemeMenu();
    });
  }
  byId("theme-toggle").setAttribute("aria-label", T("theme_btn"));
  byId("theme-toggle").setAttribute("title", T("theme_btn"));
}
function closeThemeMenu() {
  byId("theme-menu").hidden = true;
  byId("theme-toggle").setAttribute("aria-expanded", "false");
}
on("theme-toggle", "click", function (e) {
  e.stopPropagation();
  var menu = byId("theme-menu");
  var open = menu.hidden;
  if (open) renderThemeMenu();
  menu.hidden = !open;
  this.setAttribute("aria-expanded", String(open));
});
document.addEventListener("click", function (e) {
  if (!e.target.closest(".theme-pick")) closeThemeMenu();
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeThemeMenu(); });

/* ---------- Marca: nombre, iniciales, Instagram ---------- */
function applyBrand() {
  var m = marca();
  var name = m.nombre || "";
  var ini = m.iniciales || name.split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  document.getElementById("brand-name").textContent = name;
  document.getElementById("hero-name").textContent = name;
  document.getElementById("brand-mono").textContent = ini;
  document.getElementById("hero-mono").textContent = ini;
  document.title = name + " — " + (tx(m.roles) || T("brand_sub"));
  var ig = (m.instagram || "").replace(/^@/, "").trim();
  var heroIg = document.getElementById("hero-ig");
  var footIg = document.getElementById("foot-ig");
  if (ig) {
    var url = "https://www.instagram.com/" + encodeURIComponent(ig);
    heroIg.href = url; footIg.href = url;
    document.getElementById("hero-ig-txt").textContent = "@" + ig;
    footIg.textContent = "Instagram · @" + ig;
    heroIg.hidden = false; footIg.hidden = false;
  } else {
    heroIg.hidden = true; footIg.hidden = true;
  }
}

function renderLangButtons() {
  var wrap = document.getElementById("lang-toggle");
  var list = activeLangs();
  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += '<button type="button" data-lang="' + list[i] + '" aria-pressed="' + (list[i] === lang ? "true" : "false") + '" title="' + esc(I18N[list[i]].lang_name) + '">' + list[i].toUpperCase() + "</button>";
  }
  wrap.innerHTML = html;
  wrap.hidden = list.length < 2;
  var btns = wrap.querySelectorAll("button");
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener("click", function () {
      var l = this.getAttribute("data-lang");
      if (l !== lang) { lang = l; store("idioma", lang); renderAll(); }
    });
  }
}

function applyI18n() {
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  var nodes = document.querySelectorAll("[data-i18n]");
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = T(nodes[i].getAttribute("data-i18n"));
  var phs = document.querySelectorAll("[data-i18n-ph]");
  for (var j = 0; j < phs.length; j++) phs[j].setAttribute("placeholder", T(phs[j].getAttribute("data-i18n-ph")));
  var roles = tx(marca().roles);
  var frase = tx(marca().frase);
  if (roles) document.querySelector(".hero .roles").textContent = roles;
  if (frase) document.querySelector(".hero .tagline").textContent = frase;
  if (roles) { var fl = document.querySelector('[data-i18n="foot_l"]'); if (fl) fl.textContent = (marca().nombre || "") + " · " + roles; }
}

/* ---------- Navegación ---------- */
var navStack = ["home"];
function showView(name) {
  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].classList.remove("active");
  document.getElementById("view-" + name).classList.add("active");
  document.getElementById("backbar").classList.toggle("show", navStack.length > 1);
  window.scrollTo({ top: 0, behavior: "auto" });
}
function goTo(name) {
  if (navStack[navStack.length - 1] !== name) navStack.push(name);
  showView(name);
  if (name === "mapa") centerSelectedChip();
}
function goBack() {
  if (navStack.length > 1) navStack.pop();
  showView(navStack[navStack.length - 1]);
}
on("back-btn", "click", goBack);
var gotoBtns = document.querySelectorAll("[data-goto]");
for (var g = 0; g < gotoBtns.length; g++) {
  gotoBtns[g].addEventListener("click", function () { goTo(this.getAttribute("data-goto")); });
}

/* ---------- Semana ---------- */
function renderWeekDots() {
  var labels = I18N[lang].dows;
  var done = [true, false, true, true, false, false, false];
  var todayIdx = 3;
  var html = "";
  for (var i = 0; i < 7; i++) {
    html += '<span class="wdot' + (done[i] ? " done" : "") + (i === todayIdx ? " today-dot" : "") + '"><i>' +
      (done[i] ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>' : "") +
      "</i>" + labels[i] + "</span>";
  }
  document.getElementById("week-dots").innerHTML = html;
}

/* ---------- Servicios (por categorías que elige la dueña) ---------- */
function categorias() { return categoriasDe(DATA); }
function catName(c) { return tx(c.nombre) || (catTipo(c.tipo)[lang] || catTipo(c.tipo).es); }
function catById(id) { var cs = categorias(); for (var i = 0; i < cs.length; i++) if (cs[i].id === id) return cs[i]; return null; }
function servList(tipo) {
  var cs = categorias(), out = [];
  for (var i = 0; i < cs.length; i++) if (cs[i].tipo === tipo) out = out.concat(cs[i].servicios || []);
  return out;
}
function svcRowsHtml(list, tbcCount) {
  var html = "";
  if (list.length) {
    for (var i = 0; i < list.length; i++) {
      var sv = list[i];
      var meta = [parseInt(sv.min, 10) > 0 ? fmtDur(+sv.min) : sv.duracion, tx(sv.detalle)].filter(Boolean).join(" · ");
      html += '<div class="svc-row"><span class="sname">' + esc(tx(sv.nombre) || T("svc_tbc_name")) + "</span>" +
        '<span class="sprice">' + esc(sv.precio || T("price_tbc")) + "</span>" +
        (meta ? '<span class="smeta">' + esc(meta) + "</span>" : "") + "</div>";
    }
  } else {
    for (var k = 0; k < tbcCount; k++) {
      html += '<div class="svc-row"><span class="sname">' + T("svc_tbc_name") + '</span><span class="sprice">' + T("price_tbc") +
        '</span><span class="smeta">' + T("svc_tbc_meta") + "</span></div>";
    }
  }
  return html;
}
/* Página "Servicios": una tarjeta por cada categoría (manicura, masajes…). */
function renderAllServices() {
  var cs = categorias(), html = "", any = false;
  for (var i = 0; i < cs.length; i++) {
    var c = cs[i], list = c.servicios || [];
    if (list.length) any = true;
    html += '<section class="card svc-cat"><h3><span class="cat-ic" aria-hidden="true">' + catTipo(c.tipo).ic + "</span> " + esc(catName(c)) + "</h3>" + svcRowsHtml(list, 2) +
      (list.length ? "" : '<p style="margin:14px 0 0"><span class="tbc">' + esc(T("tbc")) + "</span></p>") + "</section>";
  }
  byId("svc-cats").innerHTML = html;
  var hasTrain = servList("entrenamiento").length > 0 || cs.some(function (c) { return c.tipo === "entrenamiento"; });
  var tn = document.querySelectorAll('.navgrid [data-goto="entrenamiento"], .navgrid [data-goto="biblioteca"], .navgrid [data-goto="mapa"]');
  for (var t = 0; t < tn.length; t++) tn[t].hidden = !hasTrain;
  var wk = byId("week-dots");
  var wkCard = wk && wk.closest("section, .card");
  if (wkCard) wkCard.hidden = !hasTrain;
  byId("nails-intro").textContent = T(any ? "svc_intro" : "svc_intro_tbc");
}
function renderServices(elId, tipo, tbcCount, tbcId) {
  var list = servList(tipo);
  byId(elId).innerHTML = svcRowsHtml(list, tbcCount);
  byId(tbcId).hidden = list.length > 0;
}

/* ---------- Mapa muscular ---------- */
var BM_VIEWBOX = { front: "0 0 35 93", back: "37 0 35 93" };
var BM_LABEL_BOX = { front: "-37 -4 106 101", back: "-2 -4 106 101" };
var BM_CENTER = { front: 15.8, back: 52.5 };
var BM_LABEL_ANCHOR = {
  front: { trapecio: "neck-right", hombros: "shoulder-side-left", pecho: "chest-lower-right", biceps: "biceps-left", antebrazos: "forearm-right", abdomen: "abs-upper-left", aductores: "adductors-right", cuadriceps: "quads-left" },
  back: { trapecio: "traps-upper-right", hombros: "deltoid-rear-left", triceps: "triceps-long-right", espalda: "lats-mid-left", lumbares: "lower-back-erectors-right", antebrazos: "forearm-extensors-left", gluteos: "gluteus-maximus-right", isquiotibiales: "hamstrings-medial-left", gemelos: "calves-gastroc-medial-right" }
};
var REGION_GROUP = {};
(function () {
  for (var gid in MUSCLES) {
    var regs = MUSCLES[gid].regions;
    for (var r = 0; r < regs.length; r++) REGION_GROUP[regs[r]] = gid;
  }
})();
var tapGroup = null;
function mName(id) { return MUSCLES[id][lang] || MUSCLES[id].es; }
function mShort(id) { var m = MUSCLES[id]; return (m.short && (m.short[lang] || m.short.es)) || mName(id); }

function regionRole(regionId, ex) {
  var gr = REGION_GROUP[regionId];
  if (!gr) return "";
  if (ex.primary.indexOf(gr) >= 0) return "primary";
  if (ex.secondary.indexOf(gr) >= 0) return "secondary";
  return "";
}

function buildLabels(view, ex) {
  var anchors = BM_LABEL_ANCHOR[view];
  var center = BM_CENTER[view];
  var items = [];
  function collect(list, cls) {
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      var rid = anchors[id];
      if (rid && BM_ANCH[rid]) items.push({ id: id, cls: cls, ax: BM_ANCH[rid][0], ay: BM_ANCH[rid][1], side: BM_ANCH[rid][0] < center ? "L" : "R" });
    }
  }
  collect(ex.primary, "p");
  collect(ex.secondary, "s");
  var leftEdge = view === "front" ? -2.5 : 34;
  var rightEdge = view === "front" ? 34 : 71;
  var out = "";
  var sides = ["L", "R"];
  for (var s = 0; s < sides.length; s++) {
    var group = [];
    for (var k0 = 0; k0 < items.length; k0++) if (items[k0].side === sides[s]) group.push(items[k0]);
    group.sort(function (a, b) { return a.ay - b.ay; });
    var prevY = -2;
    for (var k = 0; k < group.length; k++) {
      var it = group[k];
      var y = Math.max(it.ay, prevY + 6.4);
      prevY = y;
      var name = esc(mShort(it.id));
      var edge = sides[s] === "L" ? leftEdge : rightEdge;
      out += '<path class="lbl-line" d="M' + edge + "," + y + " L" + it.ax + "," + it.ay + '"/>' +
        '<circle class="lbl-dot" cx="' + it.ax + '" cy="' + it.ay + '" r="0.85"/>' +
        '<text class="lbl ' + it.cls + '" x="' + (sides[s] === "L" ? leftEdge - 2.5 : rightEdge + 2.5) + '" y="' + (y + 1.5) + '" text-anchor="' + (sides[s] === "L" ? "end" : "start") + '">' + name + "</text>";
    }
  }
  return out;
}

function buildBody(view, ex, withLabels) {
  var list = BM_PATHS[view];
  var s = '<svg viewBox="' + (withLabels ? BM_LABEL_BOX[view] : BM_VIEWBOX[view]) + '" role="img" aria-hidden="true">';
  for (var i = 0; i < list.length; i++) {
    var rid = list[i][0];
    var role = regionRole(rid, ex);
    var cls = "bm-region" + (role ? " " + role : "");
    var grp = REGION_GROUP[rid];
    var tap = withLabels && grp;
    if (tap) cls += " tap" + (grp === tapGroup ? " selected" : "");
    s += '<path class="' + cls + '" d="' + list[i][1] + '"' + (tap ? ' data-group="' + grp + '"' : "") + "/>";
  }
  if (withLabels) s += buildLabels(view, ex);
  return s + "</svg>";
}

function buildPose(ex) {
  var tpl = POSES[ex.id];
  if (!tpl) return "";
  function cls(id, fill) {
    if (ex.primary.indexOf(id) >= 0) return fill ? "pmf-p" : "pm-p";
    if (ex.secondary.indexOf(id) >= 0) return fill ? "pmf-s" : "pm-s";
    return "";
  }
  var out = tpl.replace(/\{\{s:(\w+)\}\}/g, function (_, id) { return cls(id, false); });
  out = out.replace(/\{\{f:(\w+)\}\}/g, function (_, id) { return cls(id, true); });
  return '<svg viewBox="0 0 200 150" role="img" aria-hidden="true">' + out + "</svg>";
}

function legendHtml(ex) {
  var leg = "<h4>" + T("primary_lbl") + "</h4><ul>";
  for (var p = 0; p < ex.primary.length; p++) leg += '<li><span class="dot p"></span>' + esc(mName(ex.primary[p])) + "</li>";
  leg += "</ul><h4>" + T("secondary_lbl") + "</h4><ul>";
  for (var s2 = 0; s2 < ex.secondary.length; s2++) leg += '<li><span class="dot s"></span>' + esc(mName(ex.secondary[s2])) + "</li>";
  return leg + "</ul>";
}
function repsText(ex) {
  return ex.reps + " " + (ex.timed ? T("seconds_word") : T("reps_word")) + (ex.perSide ? " " + T("per_side") : "");
}

/* ---------- Entrenos (los publica la dueña; si no hay, se usan los de ejemplo) ---------- */
var currentEx = null;
var currentItem = null;
var routineId = null;
function exById(id) { for (var i = 0; i < EXERCISES.length; i++) if (EXERCISES[i].id === id) return EXERCISES[i]; return null; }
function toInt(v, def) { var n = parseInt(v, 10); return isNaN(n) || n < 1 ? def : n; }
function routines() {
  var src = (DATA.entrenos && DATA.entrenos.length) ? DATA.entrenos : RUTINAS_EJEMPLO;
  var out = [];
  for (var i = 0; i < src.length; i++) {
    var r = src[i] || {};
    var items = [];
    var list = r.ejercicios || [];
    for (var j = 0; j < list.length; j++) {
      var ex = exById(list[j].id);
      if (!ex) continue;
      var tipo = list[j].tipo === "seg" ? "seg" : list[j].tipo === "reps" ? "reps" : (ex.timed ? "seg" : "reps");
      items.push({ id: ex.id, series: toInt(list[j].series, ex.sets), reps: toInt(list[j].reps, ex.reps), tipo: tipo, lado: list[j].lado === undefined ? ex.perSide : !!list[j].lado });
    }
    if (!items.length) continue;
    out.push({ id: String(r.id || "r" + i), nombre: r.nombre || {}, dias: (r.dias || []).map(Number), ejercicios: items });
  }
  return out;
}
function routineName(r) { return tx(r.nombre) || T("wod_today"); }
function todayRoutine() {
  var d = new Date().getDay(), rs = routines();
  for (var i = 0; i < rs.length; i++) if (rs[i].dias.indexOf(d) >= 0) return rs[i];
  return null;
}
function currentRoutine() {
  var rs = routines();
  for (var i = 0; i < rs.length; i++) if (rs[i].id === routineId) return rs[i];
  return todayRoutine() || rs[0] || null;
}
function itemReps(it) {
  return it.reps + " " + (it.tipo === "seg" ? T("seconds_word") : T("reps_word")) + (it.lado ? " " + T("per_side") : "");
}
function routineMinutes(r) {
  var s = 0;
  for (var i = 0; i < r.ejercicios.length; i++) {
    var it = r.ejercicios[i];
    s += it.series * (it.tipo === "seg" ? it.reps / 60 + 1.3 : 2.3) * (it.lado ? 1.6 : 1);
  }
  return Math.max(10, Math.round((s + 6) / 5) * 5);
}
function fillTpl(key, map) {
  var t = T(key);
  for (var k in map) t = t.split("{" + k + "}").join(map[k]);
  return t;
}
function daysLabel(r) {
  var names = T("days_short");
  return r.dias.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); }).map(function (d) { return names[d]; }).join(" · ");
}

/* Fila de ejercicio: la usan el entreno y la biblioteca. */
function exRowHtml(ex, num, setsLabel, repsLabel, attrs) {
  var names = "";
  for (var p = 0; p < ex.primary.length; p++) names += '<li class="p">' + esc(mName(ex.primary[p])) + "</li>";
  for (var s2 = 0; s2 < ex.secondary.length && s2 < 3; s2++) names += "<li>" + esc(mName(ex.secondary[s2])) + "</li>";
  var pose = buildPose(ex);
  return '<div class="wod-row" ' + attrs + ' role="button" tabindex="0" aria-label="' + esc(ex.name[lang]) + '">' +
    '<div class="wod-ex">' + (num ? '<span class="num">' + num + "</span>" : "") + (pose ? '<span class="wod-pose">' + pose + "</span>" : "") + '<span class="wod-name">' + esc(ex.name[lang]) + "</span></div>" +
    '<div class="wod-sets"><strong>' + setsLabel + "</strong><span>" + repsLabel + "</span></div>" +
    '<div class="wod-target"><span class="wod-mini">' + buildBody(ex.mapView, ex, false) + '</span><ul class="wod-names">' + names + "</ul></div></div>";
}
function bindRows(container, handler) {
  var rows = container.querySelectorAll(".wod-row");
  for (var r = 0; r < rows.length; r++) {
    rows[r].addEventListener("click", function () { handler(this); });
    rows[r].addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(this); }
    });
  }
}

var setState = {};
function renderExList() {
  var r = currentRoutine();
  var rs = routines();
  var chips = "";
  for (var c = 0; c < rs.length; c++) {
    var dl = daysLabel(rs[c]);
    chips += '<button type="button" class="chip" data-rid="' + esc(rs[c].id) + '" aria-pressed="' + (r && rs[c].id === r.id) + '">' + esc(routineName(rs[c])) + (dl ? ' <small class="chip-days">' + esc(dl) + "</small>" : "") + "</button>";
  }
  var chipWrap = byId("routine-chips");
  chipWrap.innerHTML = chips;
  chipWrap.hidden = rs.length < 2;
  var cb = chipWrap.querySelectorAll("[data-rid]");
  for (var b = 0; b < cb.length; b++) {
    cb[b].addEventListener("click", function () { routineId = this.getAttribute("data-rid"); mapExId = null; renderExList(); renderMuscleMap(); renderTodayNote(); });
  }
  var isToday = r && todayRoutine() && todayRoutine().id === r.id;
  byId("wod-title").textContent = r ? (isToday ? T("wod_today") + " · " : "") + routineName(r) : T("wod_today");
  byId("wod-meta").textContent = r ? fillTpl("wod_meta_tpl", { k: r.ejercicios.length, m: routineMinutes(r) }) : "";
  var html = '<div class="wod-table"><div class="wod-head"><span>' + T("th_exercise") + "</span><span>" + T("th_sets_reps") + "</span><span>" + T("th_target") + "</span></div>";
  if (r) {
    for (var i = 0; i < r.ejercicios.length; i++) {
      var it = r.ejercicios[i], ex = exById(it.id);
      html += exRowHtml(ex, i + 1, it.series + " " + T("sets_word"), itemReps(it), 'data-ex="' + ex.id + '" data-i="' + i + '"');
    }
  }
  var list = document.getElementById("ex-list");
  list.innerHTML = html + "</div>";
  bindRows(list, function (row) {
    var rr = currentRoutine();
    openExercise(row.getAttribute("data-ex"), null, rr ? rr.ejercicios[+row.getAttribute("data-i")] : null);
  });
  byId("lib-btn").textContent = fillTpl("lib_btn", { k: EXERCISES.length });
}

function renderTodayNote() {
  var r = todayRoutine();
  byId("today-note").textContent = r ? fillTpl("today_note_tpl", { r: routineName(r), k: r.ejercicios.length, m: routineMinutes(r) }) : T("today_rest");
}

/* ---------- Biblioteca de ejercicios ---------- */
var libCat = "";
var libQ = "";
function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function renderLibrary() {
  var cats = '<button type="button" class="chip" data-cat="" aria-pressed="' + (libCat === "") + '">' + esc(T("cat_all")) + "</button>";
  for (var c = 0; c < CATEGORIAS.length; c++) {
    cats += '<button type="button" class="chip" data-cat="' + CATEGORIAS[c].id + '" aria-pressed="' + (libCat === CATEGORIAS[c].id) + '">' + esc(CATEGORIAS[c][lang] || CATEGORIAS[c].es) + "</button>";
  }
  var wrap = byId("lib-cats");
  wrap.innerHTML = cats;
  var cb = wrap.querySelectorAll("[data-cat]");
  for (var b = 0; b < cb.length; b++) cb[b].addEventListener("click", function () { libCat = this.getAttribute("data-cat"); renderLibrary(); });
  byId("lib-search").setAttribute("placeholder", T("lib_search"));
  renderLibraryList();
}
function renderLibraryList() {
  var q = norm(libQ.trim());
  var html = '<div class="wod-table">', n = 0;
  for (var i = 0; i < EXERCISES.length; i++) {
    var ex = EXERCISES[i];
    if (libCat && ex.cat !== libCat) continue;
    if (q) {
      var hay = norm(ex.name.es + " " + ex.name.en + " " + ex.name.pt + " " + ex.primary.concat(ex.secondary).map(function (m) { return MUSCLES[m].es + " " + MUSCLES[m].en + " " + MUSCLES[m].pt; }).join(" "));
      if (hay.indexOf(q) < 0) continue;
    }
    n++;
    html += exRowHtml(ex, 0, ex.sets + " " + T("sets_word"), repsText(ex), 'data-ex="' + ex.id + '"');
  }
  var list = byId("lib-list");
  list.innerHTML = n ? html + "</div>" : '<p class="empty-note">' + esc(T("lib_none")) + "</p>";
  bindRows(list, function (row) { openExercise(row.getAttribute("data-ex")); });
}
on("lib-search", "input", function () { libQ = this.value; renderLibraryList(); });

/* ---------- Ficha del ejercicio ---------- */
function fillExercise(ex) {
  document.getElementById("ex-title").textContent = ex.name[lang];
  document.getElementById("ex-equip").textContent = ex.equip[lang];
  var pose = buildPose(ex);
  document.getElementById("ex-pose").innerHTML = pose;
  byId("ex-pose-box").hidden = !pose;
  document.getElementById("map-front").innerHTML = buildBody("front", ex, false);
  document.getElementById("map-back").innerHTML = buildBody("back", ex, false);
  document.getElementById("ex-legend").innerHTML = legendHtml(ex);
  var tech = "";
  for (var t2 = 0; t2 < ex.tech[lang].length; t2++) tech += "<li>" + esc(ex.tech[lang][t2]) + "</li>";
  document.getElementById("ex-tech").innerHTML = tech;
  var it = currentItem;
  var key = (it ? "r:" : "lib:") + ex.id;
  if (!setState[key]) {
    setState[key] = [];
    var n = it ? it.series : ex.sets, reps = it ? it.reps : ex.reps;
    for (var s3 = 0; s3 < n; s3++) setState[key].push({ done: false, reps: reps, weight: "", rir: ex.rir });
  }
  renderSets(key);
}
function openExercise(id, note, item) {
  var ex = exById(id);
  if (!ex) return;
  currentEx = ex;
  currentItem = item || null;
  fillExercise(ex);
  document.getElementById("ex-load-note").textContent = T(note || "load_note");
  goTo("ejercicio");
}

function renderSets(key) {
  var rows = setState[key];
  var html = "";
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    html += '<tr class="' + (r.done ? "done" : "") + '"><td><strong>' + (i + 1) + "</strong></td>" +
      '<td><input type="number" min="0" inputmode="numeric" data-set="' + i + '" data-field="reps" value="' + esc(r.reps) + '" aria-label="' + T("th_reps") + '"></td>' +
      '<td><input type="number" min="0" step="0.5" inputmode="decimal" data-set="' + i + '" data-field="weight" value="' + esc(r.weight) + '" placeholder="—" aria-label="' + T("th_weight") + '"></td>' +
      '<td><input type="number" min="0" max="10" inputmode="numeric" data-set="' + i + '" data-field="rir" value="' + esc(r.rir) + '" aria-label="RIR"></td>' +
      '<td><button type="button" class="set-done-btn" data-setbtn="' + i + '" aria-pressed="' + (r.done ? "true" : "false") + '">' + (r.done ? T("set_done") : T("set_mark")) + "</button></td></tr>";
  }
  var body = document.getElementById("sets-body");
  body.innerHTML = html;
  var inputs = body.querySelectorAll("input");
  for (var a = 0; a < inputs.length; a++) {
    inputs[a].addEventListener("change", function () {
      setState[key][parseInt(this.getAttribute("data-set"), 10)][this.getAttribute("data-field")] = this.value;
    });
  }
  var btns = body.querySelectorAll("[data-setbtn]");
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener("click", function () {
      var idx = parseInt(this.getAttribute("data-setbtn"), 10);
      setState[key][idx].done = !setState[key][idx].done;
      renderSets(key);
    });
  }
}

/* ---------- Mapa muscular (ejercicios del entreno elegido) ---------- */
var mapExId = null;
function centerSelectedChip() {
  var wrap = document.getElementById("map-chips");
  var sel = wrap.querySelector('[aria-pressed="true"]');
  if (sel && wrap.clientWidth) wrap.scrollLeft = Math.max(0, sel.offsetLeft - (wrap.clientWidth - sel.offsetWidth) / 2);
}
function mapList() {
  var r = currentRoutine();
  var list = r ? r.ejercicios.map(function (it) { return exById(it.id); }) : EXERCISES.slice(0, 5);
  if (mapExId && list.indexOf(exById(mapExId)) < 0 && exById(mapExId)) list = [exById(mapExId)].concat(list);
  return list;
}
function renderMuscleMap() {
  var list = mapList();
  var ex = exById(mapExId) || list[0] || EXERCISES[0];
  mapExId = ex.id;
  var chips = "";
  for (var c = 0; c < list.length; c++) {
    chips += '<button type="button" class="chip" data-mex="' + list[c].id + '" aria-pressed="' + (list[c].id === ex.id ? "true" : "false") + '">' + esc(list[c].name[lang]) + "</button>";
  }
  var chipWrap = document.getElementById("map-chips");
  chipWrap.innerHTML = chips;
  var chipBtns = chipWrap.querySelectorAll(".chip");
  for (var b = 0; b < chipBtns.length; b++) {
    chipBtns[b].addEventListener("click", function () { mapExId = this.getAttribute("data-mex"); renderMuscleMap(); });
  }
  centerSelectedChip();
  document.getElementById("map-ex-name").textContent = ex.name[lang];
  var pose = buildPose(ex);
  document.getElementById("map-pose").innerHTML = pose;
  byId("map-pose-box").hidden = !pose;
  document.getElementById("map-front-big").innerHTML = buildBody("front", ex, true);
  document.getElementById("map-back-big").innerHTML = buildBody("back", ex, true);
  var tapPaths = document.querySelectorAll("#view-mapa [data-group]");
  for (var tp = 0; tp < tapPaths.length; tp++) {
    tapPaths[tp].addEventListener("click", function () {
      var gr = this.getAttribute("data-group");
      tapGroup = tapGroup === gr ? null : gr;
      renderMuscleMap();
    });
  }
  document.getElementById("map-legend").innerHTML = legendHtml(ex);
  renderTapPanel();
}
/* Al tocar un músculo: todos los ejercicios de la biblioteca que lo trabajan. */
function renderTapPanel() {
  var panel = document.getElementById("map-tap-panel");
  if (!tapGroup || !MUSCLES[tapGroup]) { panel.innerHTML = "<p>" + T("map_tap_hint") + "</p>"; return; }
  var prim = "", sec = "";
  for (var i = 0; i < EXERCISES.length; i++) {
    var ex = EXERCISES[i];
    var role = ex.primary.indexOf(tapGroup) >= 0 ? "p" : ex.secondary.indexOf(tapGroup) >= 0 ? "s" : "";
    if (!role) continue;
    var btn = '<button type="button" class="chip" data-tap-ex="' + ex.id + '">' + esc(ex.name[lang]) + "</button>";
    if (role === "p") prim += btn; else sec += btn;
  }
  var html = "<h4>" + esc(mName(tapGroup)) + "</h4>";
  if (!prim && !sec) html += "<p>" + T("map_tap_none") + "</p>";
  if (prim) html += '<p class="tap-lbl">' + T("primary_lbl") + '</p><div class="tap-ex">' + prim + "</div>";
  if (sec) html += '<p class="tap-lbl">' + T("secondary_lbl") + '</p><div class="tap-ex">' + sec + "</div>";
  panel.innerHTML = html;
  var exBtns = panel.querySelectorAll("[data-tap-ex]");
  for (var b = 0; b < exBtns.length; b++) {
    exBtns[b].addEventListener("click", function () { openExercise(this.getAttribute("data-tap-ex")); });
  }
}
on("map-open-ex", "click", function () {
  var r = currentRoutine(), it = null;
  if (r) for (var i = 0; i < r.ejercicios.length; i++) if (r.ejercicios[i].id === mapExId) it = r.ejercicios[i];
  openExercise(mapExId, null, it);
});
on("express-btn", "click", function () {
  var r = currentRoutine();
  if (r) openExercise(r.ejercicios[0].id, "express_note", r.ejercicios[0]);
  else openExercise(EXERCISES[0].id, "express_note");
});

/* ---------- Nutrición ---------- */
function renderNutrition() {
  var html = "";
  for (var i = 0; i < MACROS.length; i++) {
    html += '<div class="macro"><div class="mv">' + MACROS[i].v + '</div><div class="ml">' + esc(MACROS[i].l[lang]) + "</div>" +
      '<div class="bar' + (MACROS[i].green ? " green" : "") + '"><i style="width:' + MACROS[i].pct + '%"></i></div></div>';
  }
  document.getElementById("macro-grid").innerHTML = html;
  var mh = "";
  for (var j = 0; j < MEALS.length; j++) {
    mh += '<div class="meal-row"><span><span class="mn">' + esc(MEALS[j].n[lang]) + '</span><br><span class="md">' + esc(MEALS[j].d[lang]) + '</span></span><span class="mk">' + MEALS[j].k + "</span></div>";
  }
  document.getElementById("meal-list").innerHTML = mh;
}

/* ---------- Portafolio ---------- */
function photoList() {
  return (Array.isArray(DATA.fotos) ? DATA.fotos : []).filter(function (f) { return f && /^fotos\/[\w.-]+\.(jpe?g|png|webp)$/i.test(String(f.f)); });
}
function openPhoto(i) {
  var list = photoList();
  if (!list.length) return;
  i = (i + list.length) % list.length;
  var box = document.getElementById("lightbox");
  if (!box) {
    box = document.createElement("div");
    box.id = "lightbox"; box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    document.body.appendChild(box);
    box.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-lb");
      if (a === "prev") openPhoto(+box.getAttribute("data-i") - 1);
      else if (a === "next") openPhoto(+box.getAttribute("data-i") + 1);
      else if (e.target.tagName !== "IMG") { box.hidden = true; document.body.style.overflow = ""; }
    });
  }
  var f = list[i];
  box.setAttribute("data-i", i);
  box.innerHTML = '<button type="button" class="lb-x" aria-label="' + esc(T("close")) + '">✕</button>' +
    '<img src="' + esc(f.f) + '" alt="' + esc(f.t || T("port_work_h")) + '">' + (f.t ? '<p class="lb-cap">' + esc(f.t) + "</p>" : "") +
    (list.length > 1 ? '<button type="button" class="lb-nav prev" data-lb="prev" aria-label="‹">‹</button><button type="button" class="lb-nav next" data-lb="next" aria-label="›">›</button>' : "");
  box.hidden = false; document.body.style.overflow = "hidden";
}
function renderPortfolio() {
  var fotos = photoList();
  var hasTrain = categorias().some(function (c) { return c.tipo === "entrenamiento"; });
  var baCard = byId("pf-ba") && byId("pf-ba").closest("section");
  if (fotos.length) {
    var g = "";
    for (var k = 0; k < fotos.length; k++) g += '<button type="button" class="pf-photo" data-ph="' + k + '"><img loading="lazy" src="' + esc(fotos[k].f) + '" alt="' + esc(fotos[k].t || T("port_work_h")) + '"></button>';
    byId("pf-nails").innerHTML = g;
    var hd = byId("pf-nails").parentNode.querySelector("h3"); if (hd) hd.textContent = T("port_work_h");
    var intro = document.querySelector('[data-i18n="port_intro"]'); if (intro) intro.textContent = T("port_intro_photos");
    var nd = document.querySelector('[data-i18n="nav_port_d"]'); if (nd) nd.textContent = T("nav_port_d_photos");
    var bt = byId("pf-nails").querySelectorAll(".pf-photo");
    for (var b = 0; b < bt.length; b++) bt[b].addEventListener("click", function () { openPhoto(+this.getAttribute("data-ph")); });
    if (baCard) baCard.hidden = !hasTrain;
    return;
  }
  if (baCard) baCard.hidden = !hasTrain;
  var cam = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15.5" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4.5 18.5l4.7-4.2 3.3 2.8 3-2.5 4 3.4"/></svg>';
  var html = "";
  for (var i = 1; i <= 6; i++) html += '<div class="pf-tile"><div>' + cam + '<span class="pt">' + T("design_lbl") + " " + i + '</span><span class="ps">' + T("photo_tbc") + "</span></div></div>";
  document.getElementById("pf-nails").innerHTML = html;
  var ba = "";
  for (var c = 1; c <= 2; c++) {
    var tile = '<div class="pf-tile" style="aspect-ratio:1"><div>' + cam + '<span class="pt">' + T("client_lbl") + " " + c + '</span><span class="ps">' + T("photo_tbc") + "</span></div></div>";
    ba += '<div class="ba-pair"><div><span class="ba-tag">' + T("before") + "</span>" + tile + '</div><div><span class="ba-tag after">' + T("after") + "</span>" + tile + "</div></div>";
  }
  document.getElementById("pf-ba").innerHTML = ba;
}

/* ---------- Reservas ---------- */
var today = new Date(); today.setHours(0, 0, 0, 0);
var calCursor = new Date(today.getFullYear(), today.getMonth(), 1);
var selectedDate = null;
var selectedSlot = null;

function pad2(n) { return (n < 10 ? "0" : "") + n; }
function dateKey(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function slotById(id) { for (var i = 0; i < SLOTS.length; i++) if (SLOTS[i].id === id) return SLOTS[i]; return null; }
function offeredSlots() {
  var ids = (DATA.horario && DATA.horario.bloques) || [];
  return SLOTS.filter(function (s) { return ids.indexOf(s.id) >= 0; });
}
function workDay(d) {
  var dias = (DATA.horario && DATA.horario.dias) || [];
  return dias.indexOf(d.getDay()) >= 0;
}
/* Estado de un bloque: "" libre, "blocked" no disponible, "taken" ocupado */
function slotState(d, id) {
  var key = dateKey(d), rg = rangeOf(id);
  var bl = (DATA.bloqueos && DATA.bloqueos[key]) || [];
  if (bl.indexOf("all") >= 0 || bl.some(function (b) { return b === id || overlaps(rangeOf(b), rg); })) return "blocked";
  var oc = (DATA.ocupados && DATA.ocupados[key]) || [];
  if (oc.some(function (o) { return o === id || overlaps(rangeOf(o), rg); })) return "taken";
  return "";
}
/* ---- modo "horas sueltas": inicios libres cada 15 min según lo que dura el servicio ---- */
function selectedService() {
  var sel = document.getElementById("book-service");
  var parts = String((sel && sel.value) || "").split(":");
  var c = catById(parts[0]);
  return c && parts[1] !== "" && parts[1] !== undefined ? (c.servicios || [])[parseInt(parts[1], 10)] : null;
}
function currentDuration() { var sv = selectedService(); return sv ? svcMinutes(sv) : 60; }
function freeStarts(d) {
  var key = dateKey(d), dr = horarioDia(DATA.horario), dur = currentDuration();
  var bl = (DATA.bloqueos && DATA.bloqueos[key]) || [];
  if (bl.indexOf("all") >= 0) return [];
  var busy = bl.concat((DATA.ocupados && DATA.ocupados[key]) || []).map(rangeOf).filter(Boolean);
  var now = -1;
  if (d.getTime() === today.getTime()) { var n = new Date(); now = n.getHours() * 60 + n.getMinutes(); }
  var out = [];
  for (var t = dr[0]; t + dur <= dr[1]; t += PASO_MIN) {
    if (t <= now) continue;
    var r = [t, t + dur];
    if (busy.some(function (b) { return overlaps(b, r); })) continue;
    out.push(t);
  }
  return out;
}
function dayOpen(d) {
  if (d < today || !workDay(d)) return false;
  if (horasSueltas(DATA.horario)) return freeStarts(d).length > 0;
  var slots = offeredSlots();
  for (var i = 0; i < slots.length; i++) if (!slotState(d, slots[i].id)) return true;
  return false;
}

function renderServiceSelect() {
  var sel = document.getElementById("book-service");
  var prev = sel.value;
  var cs = categorias(), html = "";
  for (var c = 0; c < cs.length; c++) {
    var cat = cs[c], list = cat.servicios || [];
    html += '<optgroup label="' + esc(catTipo(cat.tipo).ic + " " + catName(cat)) + '">';
    if (!list.length) html += '<option value="' + esc(cat.id) + ':">' + esc(catName(cat)) + "</option>";
    for (var i = 0; i < list.length; i++) {
      var sv = list[i];
      html += '<option value="' + esc(cat.id) + ":" + i + '">' + esc(tx(sv.nombre) || T("svc_tbc_name")) + (sv.precio ? " · " + esc(sv.precio) : "") + "</option>";
    }
    html += "</optgroup>";
  }
  sel.innerHTML = html;
  if (prev && sel.querySelector('option[value="' + prev + '"]')) sel.value = prev;
}

function renderSlots() {
  var wrap = document.getElementById("slot-chips");
  var hn = document.getElementById("hours-note");
  if (hn) hn.textContent = T(horasSueltas(DATA.horario) ? "hours_free" : "hours_tbc");
  if (horasSueltas(DATA.horario)) { renderFreeSlots(wrap); return; }
  var slots = offeredSlots();
  if (selectedSlot && selectedDate && slotState(selectedDate, selectedSlot)) selectedSlot = null;
  var html = "";
  for (var i = 0; i < slots.length; i++) {
    var s = slots[i];
    var st = selectedDate ? slotState(selectedDate, s.id) : "";
    html += '<button type="button" class="chip' + (st === "taken" ? " taken" : "") + '" data-slot="' + s.id + '" aria-pressed="' + (selectedSlot === s.id ? "true" : "false") + '"' +
      (st ? " disabled" : "") + ">" + esc(s[lang]) + (st === "blocked" ? " · " + T("slot_blocked") : st === "taken" ? " · " + T("slot_taken") : "") + "</button>";
  }
  wrap.innerHTML = html;
  var chips = wrap.querySelectorAll(".chip");
  for (var c = 0; c < chips.length; c++) {
    chips[c].addEventListener("click", function () {
      selectedSlot = this.getAttribute("data-slot");
      var all = wrap.querySelectorAll(".chip");
      for (var k = 0; k < all.length; k++) all[k].setAttribute("aria-pressed", all[k] === this ? "true" : "false");
      updateMessage();
    });
  }
}

function renderFreeSlots(wrap) {
  var dur = currentDuration();
  var starts = selectedDate ? freeStarts(selectedDate) : [];
  var ids = starts.map(function (t) { return m2hm(t) + "-" + m2hm(t + dur); });
  if (selectedSlot && ids.indexOf(selectedSlot) < 0) selectedSlot = null;
  var html = "";
  if (!selectedDate) html = '<p class="hint-sm">' + esc(T("slot_pick_day")) + "</p>";
  else if (!ids.length) html = '<p class="hint-sm">' + esc(T("slot_none")) + "</p>";
  else {
    html = '<p class="hint-sm">' + esc(fillTpl("slot_dur", { d: fmtDur(dur) })) + '</p><div class="time-grid">';
    for (var i = 0; i < ids.length; i++) html += '<button type="button" class="chip" data-slot="' + ids[i] + '" aria-pressed="' + (selectedSlot === ids[i] ? "true" : "false") + '">' + hora12(starts[i]) + "</button>";
    html += "</div>";
  }
  wrap.innerHTML = html;
  var chips = wrap.querySelectorAll(".chip");
  for (var c = 0; c < chips.length; c++) {
    chips[c].addEventListener("click", function () {
      selectedSlot = this.getAttribute("data-slot");
      var all = wrap.querySelectorAll(".chip");
      for (var k = 0; k < all.length; k++) all[k].setAttribute("aria-pressed", all[k] === this ? "true" : "false");
      updateMessage();
    });
  }
}

function renderCalendar() {
  var y = calCursor.getFullYear(), m = calCursor.getMonth();
  var mt = calCursor.toLocaleDateString(T("months_locale"), { month: "long", year: "numeric" });
  document.getElementById("cal-title").textContent = mt.charAt(0).toUpperCase() + mt.slice(1);
  var dows = I18N[lang].dows;
  var dh = "";
  for (var d = 0; d < 7; d++) dh += '<div class="cal-dow">' + dows[d] + "</div>";
  document.getElementById("cal-dow").innerHTML = dh;
  var startOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  var daysInMonth = new Date(y, m + 1, 0).getDate();
  var html = "";
  for (var e = 0; e < startOffset; e++) html += '<div class="cal-empty"></div>';
  for (var day = 1; day <= daysInMonth; day++) {
    var dt = new Date(y, m, day);
    var open = dayOpen(dt);
    var closedFuture = !open && dt >= today;
    var isSel = selectedDate && dt.getTime() === selectedDate.getTime();
    var isToday = dt.getTime() === today.getTime();
    html += '<button type="button" class="cal-day' + (isSel ? " selected" : "") + (isToday ? " is-today" : "") + (closedFuture ? " blocked" : "") + '" data-day="' + day + '"' + (open ? "" : " disabled") + ">" + day + "</button>";
  }
  var grid = document.getElementById("cal-grid");
  grid.innerHTML = html;
  var btns = grid.querySelectorAll(".cal-day:not(:disabled)");
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener("click", function () {
      selectedDate = new Date(y, m, parseInt(this.getAttribute("data-day"), 10));
      renderCalendar(); renderSlots(); updateMessage();
    });
  }
  if (selectedDate && !dayOpen(selectedDate)) { selectedDate = null; selectedSlot = null; }
  document.getElementById("cal-prev").disabled = calCursor <= new Date(today.getFullYear(), today.getMonth(), 1);
}
on("cal-prev", "click", function () {
  calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() - 1, 1); renderCalendar();
});
on("cal-next", "click", function () {
  calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + 1, 1); renderCalendar();
});
on("book-service", "change", function () { renderCalendar(); renderSlots(); updateMessage(); });
on("book-name", "input", updateMessage);

function waNumber() { return String((DATA.contacto && DATA.contacto.whatsapp) || "").replace(/\D/g, ""); }

function updateMessage() {
  var name = document.getElementById("book-name").value.trim();
  var val = document.getElementById("book-service").value;
  var box = document.getElementById("book-msg");
  var wa = document.getElementById("wa-btn");
  var num = waNumber();
  document.getElementById("wa-tbc").hidden = !!num;
  wa.hidden = !num;
  if (!selectedDate || !selectedSlot || !name) {
    box.value = T("msg_pick");
    wa.setAttribute("aria-disabled", "true");
    wa.classList.add("is-off");
    wa.href = "#";
    return;
  }
  var dateStr = fechaUS(selectedDate, true);
  if (lang !== "en") dateStr = dateStr.charAt(0).toLowerCase() + dateStr.slice(1);
  var parts = String(val || "").split(":");
  var catObj = catById(parts[0]);
  var cat = catObj ? catObj.id : "otro";
  var sv = catObj && parts[1] !== "" && parts[1] !== undefined ? (catObj.servicios || [])[parseInt(parts[1], 10)] : null;
  var svcWord = '"' + (sv ? tx(sv.nombre) : catObj ? catName(catObj) : "") + '"';
  var slot = slotById(selectedSlot);
  var code = "#R " + dateKey(selectedDate) + " " + selectedSlot + " " + cat;
  box.value = T("msg_hello") + " " + name + ". " + T("msg_want") + " " + svcWord + " " + T("msg_on") + " " + dateStr + ", " +
    T("msg_slot_in") + " " + (slot ? slot[lang] : rangeLabel(selectedSlot)).replace(/\.$/, "") + ". " + T("msg_pending") + " " + T("msg_thanks") + "\n\n" + T("msg_code") + ": " + code;
  if (num) {
    wa.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(box.value);
    wa.removeAttribute("aria-disabled");
    wa.classList.remove("is-off");
  }
}
on("wa-btn", "click", function (e) {
  if (this.getAttribute("aria-disabled") === "true") e.preventDefault();
});

on("copy-btn", "click", function () {
  var box = document.getElementById("book-msg");
  var note = document.getElementById("copied-note");
  function done() { note.classList.add("show"); setTimeout(function () { note.classList.remove("show"); }, 3200); }
  function fallback() {
    box.removeAttribute("readonly"); box.select();
    try { document.execCommand("copy"); } catch (e) {}
    box.setAttribute("readonly", ""); done();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(done, fallback);
  else fallback();
});

function renderInfo() {
  var c = DATA.contacto || {};
  var rows = [["info_place", tx(c.lugar)], ["info_pay", tx(c.pago)], ["info_deposit", tx(c.deposito)]];
  var html = "";
  for (var i = 0; i < rows.length; i++) if (rows[i][1]) html += "<dt>" + T(rows[i][0]) + "</dt><dd>" + esc(rows[i][1]) + "</dd>";
  document.getElementById("info-list").innerHTML = html;
  document.getElementById("info-card").hidden = !html;
}

/* ---------- Tarjeta de sellos (fidelidad) ----------
   La dueña crea la tarjeta de cada clienta en su panel y le manda un enlace
   con #tarjeta=CÓDIGO. Los sellos se publican en datos.json solo con ese
   código (sin nombres); el nombre viaja en el enlace y se queda en el
   teléfono de la clienta. */
var myCard = null;
var openCardOnStart = false;
function loyalty() {
  var f = DATA.fidelidad || {};
  return { activa: !!f.activa, meta: Math.min(20, Math.max(2, parseInt(f.meta, 10) || 10)), premio: f.premio || {}, regla: f.regla || {} };
}
function readCardFromHash() {
  var h = String(location.hash || "").replace(/^#/, "");
  if (!h) return null;
  var params = {};
  h.split("&").forEach(function (kv) {
    var p = kv.split("=");
    try { params[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); } catch (e) {}
  });
  if (params.tarjeta && /^[A-Za-z0-9]{4,20}$/.test(params.tarjeta)) return { id: params.tarjeta, n: String(params.n || "").slice(0, 40) };
  return null;
}
var GIFT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="8.5" width="17" height="12" rx="1.5"/><path d="M2.5 8.5h19v4h-19zM12 8.5v12M12 8.5c-1.5-3.5-5.5-4-5.5-1.5 0 1.5 2.5 1.5 5.5 1.5zM12 8.5c1.5-3.5 5.5-4 5.5-1.5 0 1.5-2.5 1.5-5.5 1.5z"/></svg>';
var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function renderLoyalty() {
  var L = loyalty();
  var nav = byId("nav-loyalty");
  var card = myCard ? (DATA.tarjetas || {})[myCard.id] : null;
  nav.hidden = !(L.activa || (myCard && card));
  byId("loy-nav-t").textContent = T("loy_nav_t");
  byId("loy-nav-d").textContent = card ? fillTpl("loy_nav_d", { s: Math.min(card.s || 0, L.meta), m: L.meta }) : T("loy_nav_d_none");
  var premio = tx(L.premio) || T("loy_prize_default");
  var regla = tx(L.regla) || T("loy_rule_default");
  var html = "";
  if (myCard && card) {
    var s = Math.max(0, Math.min(parseInt(card.s, 10) || 0, L.meta));
    var dots = "";
    for (var i = 0; i < L.meta; i++) {
      var on = i < s, last = i === L.meta - 1;
      dots += '<span class="stamp' + (on ? " on" : "") + (last ? " gift" : "") + '">' + (on ? CHECK_SVG : last ? GIFT_SVG : "") + "</span>";
    }
    var ready = s >= L.meta;
    html = '<div class="stamp-card">' +
      '<div class="sc-top"><span class="sc-mono">' + esc(marca().iniciales || "") + '</span><span class="sc-biz">' + esc(marca().nombre || "") + '</span><span class="sc-count">' + s + " / " + L.meta + "</span></div>" +
      '<div class="sc-name">' + esc(myCard.n ? fillTpl("loy_card_of", { cn: myCard.n }) : T("loy_h")) + "</div>" +
      '<div class="stamps">' + dots + "</div>" +
      '<div class="sc-prize">' + (ready ? esc(T("loy_ready")) : esc(fillTpl("loy_left", { k: L.meta - s }))) + "<br><strong>" + esc(premio) + "</strong></div>" +
      "</div>" +
      '<section class="card"><h3>' + esc(T("loy_how_h")) + "</h3><p>" + esc(regla) + "</p>" +
      (card.c ? "<p>" + esc(fillTpl("loy_rewards", { c: card.c })) + "</p>" : "") +
      '<p class="hint-sm">' + esc(T("loy_update_note")) + '</p><button type="button" class="btn ghost small" id="loy-forget">' + esc(T("loy_forget")) + "</button></section>";
  } else if (myCard && !card) {
    html = '<section class="card"><h3>' + esc(T("loy_h")) + "</h3><p>" + esc(T("loy_notfound")) + '</p><button type="button" class="btn ghost small" id="loy-forget">' + esc(T("loy_forget")) + "</button></section>";
  } else {
    var ex = "";
    for (var k = 0; k < L.meta; k++) ex += '<span class="stamp' + (k < 3 ? " on" : "") + (k === L.meta - 1 ? " gift" : "") + '">' + (k < 3 ? CHECK_SVG : k === L.meta - 1 ? GIFT_SVG : "") + "</span>";
    html = '<div class="stamp-card demo"><div class="sc-top"><span class="sc-mono">' + esc(marca().iniciales || "") + '</span><span class="sc-biz">' + esc(marca().nombre || "") + '</span><span class="sc-count">3 / ' + L.meta + '</span></div><div class="stamps">' + ex + '</div><div class="sc-prize"><strong>' + esc(premio) + "</strong></div></div>" +
      '<section class="card"><h3>' + esc(T("loy_how_h")) + "</h3><p>" + esc(regla) + "</p><p>" + esc(fillTpl("loy_get", { m: L.meta })) + "</p></section>";
  }
  byId("loy-card").innerHTML = html;
  var fg = document.getElementById("loy-forget");
  if (fg) fg.addEventListener("click", function () {
    try { localStorage.removeItem("mi-tarjeta:" + SITE); } catch (e) {}
    myCard = null;
    if (location.hash) history.replaceState(null, "", location.pathname);
    renderLoyalty();
  });
}

/* ---------- Todo junto ---------- */
function renderAll() {
  if (activeLangs().indexOf(lang) < 0) lang = activeLangs()[0];
  var steps = [
    applyTheme, renderThemeMenu, applyBrand, renderLangButtons, applyI18n,
    renderWeekDots, renderAllServices, renderLoyalty,
    function () { renderServices("train-services", "entrenamiento", 2, "train-tbc"); },
    renderExList, renderTodayNote, renderLibrary, renderMuscleMap, renderNutrition, renderPortfolio,
    renderServiceSelect, renderCalendar, renderSlots, renderInfo, updateMessage,
    function () { if (navStack[navStack.length - 1] === "ejercicio" && currentEx) fillExercise(currentEx); }
  ];
  /* Si una parte falla (por ejemplo, por un archivo viejo guardado en el
     teléfono), las demás se siguen mostrando. */
  for (var i = 0; i < steps.length; i++) {
    try { steps[i](); } catch (e) { if (window.console) console.error("renderAll", i, e); }
  }
}

function setData(d) {
  if (!d || typeof d !== "object") return;
  var out = JSON.parse(JSON.stringify(DEFAULT_DATA));
  for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k)) out[k] = d[k];
  DATA = out;
}

/* Si el teléfono abrió una página vieja que no carga ejercicios.js,
   se carga aquí y se vuelve a dibujar todo. */
function ensureLibrary(done) {
  if (typeof EXERCISES !== "undefined" && typeof CATEGORIAS !== "undefined") return;
  var sc = document.createElement("script");
  sc.src = "ejercicios.js?v=6";
  sc.onload = done;
  document.head.appendChild(sc);
}

/* 1) Datos guardados en el teléfono (si hay) para abrir rápido y sin internet.
   2) Después, los datos frescos del sitio. */
(function start() {
  var fromHash = readCardFromHash();
  if (fromHash) { store("mi-tarjeta", fromHash); myCard = fromHash; openCardOnStart = true; }
  else myCard = load("mi-tarjeta");
  var cached = load("datos-cache");
  if (cached) setData(cached);
  var saved = load("idioma");
  lang = saved && LANGS.indexOf(saved) >= 0 ? saved : (marca().idiomaInicial || "es");
  renderAll();
  if (openCardOnStart) goTo("tarjeta");
  ensureLibrary(renderAll);
  fetch("datos.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      setData(d);
      store("datos-cache", d);
      if (!load("idioma")) lang = marca().idiomaInicial || lang;
      document.getElementById("offline-note").hidden = true;
      renderAll();
    })
    .catch(function () {
      document.getElementById("offline-note").hidden = !cached;
    });
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
}
