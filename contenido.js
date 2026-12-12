/* Contenido de entrenamiento, nutrición y horarios en ES / EN / PT.
   Grupos musculares con los valores de free-exercise-db (Unlicense):
   primaryMuscles / secondaryMuscles. Cada grupo apunta a sus regiones
   del dibujo @emmorts/body-muscles (js/mapa-cuerpo.js). */
var MUSCLES = {
  cuadriceps: { es: "Cuádriceps", en: "Quadriceps", pt: "Quadríceps", regions: ["quads-left", "quads-right"] },
  gluteos: { es: "Glúteos", en: "Glutes", pt: "Glúteos", regions: ["gluteus-medius-left", "gluteus-maximus-left", "gluteus-medius-right", "gluteus-maximus-right"] },
  isquiotibiales: { es: "Isquiotibiales", en: "Hamstrings", pt: "Posteriores da coxa", short: { es: "Isquiotibiales", en: "Hamstrings", pt: "Posteriores" }, regions: ["hamstrings-medial-left", "hamstrings-lateral-left", "hamstrings-medial-right", "hamstrings-lateral-right"] },
  lumbares: { es: "Lumbares (erectores)", en: "Lower back (erectors)", pt: "Lombar (eretores)", short: { es: "Lumbares", en: "Lower back", pt: "Lombar" }, regions: ["lower-back-erectors-left", "lower-back-ql-left", "lower-back-erectors-right", "lower-back-ql-right"] },
  abdomen: { es: "Abdomen", en: "Abs", pt: "Abdômen", regions: ["abs-upper-left", "abs-upper-right", "abs-lower-left", "abs-lower-right"] },
  aductores: { es: "Aductores", en: "Adductors", pt: "Adutores", regions: ["adductors-left", "adductors-right"] },
  pecho: { es: "Pecho", en: "Chest", pt: "Peito", regions: ["chest-upper-left", "chest-lower-left", "chest-upper-right", "chest-lower-right"] },
  hombros: { es: "Hombros", en: "Shoulders", pt: "Ombros", regions: ["shoulder-front-left", "shoulder-side-left", "shoulder-front-right", "shoulder-side-right", "deltoid-rear-left", "deltoid-rear-right"] },
  triceps: { es: "Tríceps", en: "Triceps", pt: "Tríceps", regions: ["triceps-long-left", "triceps-lateral-left", "triceps-long-right", "triceps-lateral-right"] },
  espalda: { es: "Espalda (dorsales)", en: "Back (lats)", pt: "Costas (dorsais)", short: { es: "Dorsales", en: "Lats", pt: "Dorsais" }, regions: ["lats-upper-left", "lats-mid-left", "lats-lower-left", "lats-upper-right", "lats-mid-right", "lats-lower-right"] },
  biceps: { es: "Bíceps", en: "Biceps", pt: "Bíceps", regions: ["biceps-left", "biceps-right"] },
  trapecio: { es: "Trapecio", en: "Trapezius", pt: "Trapézio", regions: ["neck-left", "neck-right", "nape", "traps-upper-left", "traps-mid-left", "traps-lower-left", "traps-upper-right", "traps-mid-right", "traps-lower-right"] },
  gemelos: { es: "Gemelos", en: "Calves", pt: "Panturrilhas", regions: ["calves-gastroc-medial-left", "calves-gastroc-lateral-left", "calves-soleus-left", "calves-gastroc-medial-right", "calves-gastroc-lateral-right", "calves-soleus-right"] },
  antebrazos: { es: "Antebrazos", en: "Forearms", pt: "Antebraços", regions: ["forearm-left", "forearm-right", "forearm-flexors-left", "forearm-extensors-left", "forearm-flexors-right", "forearm-extensors-right"] }
};

/* La biblioteca de ejercicios (EXERCISES) está en ejercicios.js. */

var MACROS = [
  { v: "1.420", l: { es: "Calorías · meta 1.850 kcal", en: "Calories · goal 1,850 kcal", pt: "Calorias · meta 1.850 kcal" }, pct: 77, green: false },
  { v: "118 g", l: { es: "Proteína · meta 130 g", en: "Protein · goal 130 g", pt: "Proteína · meta 130 g" }, pct: 91, green: true },
  { v: "152 g", l: { es: "Carbohidratos · meta 200 g", en: "Carbs · goal 200 g", pt: "Carboidratos · meta 200 g" }, pct: 76, green: false },
  { v: "44 g", l: { es: "Grasa · meta 60 g", en: "Fat · goal 60 g", pt: "Gordura · meta 60 g" }, pct: 73, green: true }
];
var MEALS = [
  { n: { es: "Desayuno", en: "Breakfast", pt: "Café da manhã" }, d: { es: "Huevos revueltos, avena y fruta", en: "Scrambled eggs, oats and fruit", pt: "Ovos mexidos, aveia e fruta" }, k: "420 kcal" },
  { n: { es: "Almuerzo", en: "Lunch", pt: "Almoço" }, d: { es: "Pollo a la plancha, arroz y ensalada", en: "Grilled chicken, rice and salad", pt: "Frango grelhado, arroz e salada" }, k: "610 kcal" },
  { n: { es: "Merienda", en: "Snack", pt: "Lanche" }, d: { es: "Yogur griego con nueces", en: "Greek yogurt with walnuts", pt: "Iogurte grego com nozes" }, k: "210 kcal" },
  { n: { es: "Cena", en: "Dinner", pt: "Jantar" }, d: { es: "Por registrar", en: "Not logged yet", pt: "Ainda não registrado" }, k: "—" }
];

/* Bloques de dos horas que se pueden ofrecer. La profesional elige en
   su panel cuáles ofrece y qué días atiende. */
var SLOTS = [
  { id: "08-10", es: "8:00–10:00 a. m.", en: "8:00–10:00 AM", pt: "8h–10h" },
  { id: "10-12", es: "10:00 a. m.–12:00 p. m.", en: "10:00 AM–12:00 PM", pt: "10h–12h" },
  { id: "12-14", es: "12:00–2:00 p. m.", en: "12:00–2:00 PM", pt: "12h–14h" },
  { id: "14-16", es: "2:00–4:00 p. m.", en: "2:00–4:00 PM", pt: "14h–16h" },
  { id: "16-18", es: "4:00–6:00 p. m.", en: "4:00–6:00 PM", pt: "16h–18h" },
  { id: "18-20", es: "6:00–8:00 p. m.", en: "6:00–8:00 PM", pt: "18h–20h" }
];

/* Figuras dibujadas a mano, de lado, en la posición de cada ejercicio.
   {{s:músculo}} = trazo, {{f:músculo}} = relleno; se pintan en rojo
   (principal) o naranja (secundario). viewBox 0 0 200 150. */
var POSES = {
  "sentadilla":
    '<line x1="8" y1="140" x2="192" y2="140" class="pose-ground"/>' +
    '<polyline points="106,138 90,108 124,92" class="pl" style="stroke-width:7;opacity:.4"/>' +
    '<polyline points="98,138 80,106 116,90" class="pl" style="stroke-width:8"/>' +
    '<line x1="84" y1="101" x2="112" y2="87" class="pm {{s:cuadriceps}}" style="stroke-width:10"/>' +
    '<line x1="88" y1="112" x2="118" y2="97" class="pm {{s:isquiotibiales}}" style="stroke-width:6"/>' +
    '<circle cx="117" cy="90" r="8.5" class="pmf {{f:gluteos}}"/>' +
    '<line x1="116" y1="90" x2="94" y2="50" class="pl" style="stroke-width:11"/>' +
    '<line x1="121" y1="84" x2="100" y2="48" class="pm {{s:lumbares}}" style="stroke-width:6"/>' +
    '<line x1="110" y1="86" x2="90" y2="54" class="pm {{s:abdomen}}" style="stroke-width:5"/>' +
    '<circle cx="97" cy="49" r="12" class="pose-plate"/>' +
    '<circle cx="97" cy="49" r="4" class="pose-hole"/>' +
    '<line x1="94" y1="50" x2="103" y2="42" class="pl" style="stroke-width:6"/>' +
    '<circle cx="84" cy="37" r="9" class="pose-head"/>' +
    '<line x1="98" y1="138" x2="114" y2="138" class="pl" style="stroke-width:5"/>',
  "peso-muerto":
    '<line x1="8" y1="140" x2="192" y2="140" class="pose-ground"/>' +
    '<polyline points="106,138 102,98 126,80" class="pl" style="stroke-width:8"/>' +
    '<line x1="130" y1="86" x2="108" y2="102" class="pm {{s:isquiotibiales}}" style="stroke-width:10"/>' +
    '<circle cx="127" cy="79" r="8.5" class="pmf {{f:gluteos}}"/>' +
    '<line x1="126" y1="80" x2="76" y2="46" class="pl" style="stroke-width:11"/>' +
    '<line x1="122" y1="72" x2="78" y2="40" class="pm {{s:lumbares}}" style="stroke-width:6"/>' +
    '<line x1="84" y1="42" x2="71" y2="38" class="pm {{s:trapecio}}" style="stroke-width:6"/>' +
    '<circle cx="60" cy="35" r="9" class="pose-head"/>' +
    '<line x1="76" y1="46" x2="88" y2="94" class="pl" style="stroke-width:6"/>' +
    '<line x1="83" y1="72" x2="88" y2="94" class="pm {{s:antebrazos}}" style="stroke-width:5"/>' +
    '<line x1="88" y1="84" x2="88" y2="112" class="pose-bar"/>' +
    '<circle cx="88" cy="100" r="12" class="pose-plate"/>' +
    '<circle cx="88" cy="100" r="4" class="pose-hole"/>' +
    '<line x1="106" y1="138" x2="121" y2="138" class="pl" style="stroke-width:5"/>',
  "press-banca":
    '<line x1="8" y1="140" x2="192" y2="140" class="pose-ground"/>' +
    '<line x1="42" y1="104" x2="42" y2="140" class="pose-bench" style="stroke-width:3"/>' +
    '<line x1="140" y1="104" x2="140" y2="140" class="pose-bench" style="stroke-width:3"/>' +
    '<line x1="26" y1="104" x2="152" y2="104" class="pose-bench"/>' +
    '<line x1="108" y1="95" x2="58" y2="95" class="pl" style="stroke-width:12"/>' +
    '<circle cx="40" cy="95" r="9" class="pose-head"/>' +
    '<polyline points="108,95 126,112 128,136" class="pl" style="stroke-width:8"/>' +
    '<line x1="128" y1="138" x2="143" y2="138" class="pl" style="stroke-width:5"/>' +
    '<ellipse cx="67" cy="90" rx="10" ry="6.5" class="pmf {{f:pecho}}"/>' +
    '<polyline points="56,95 54,70 56,52" class="pl" style="stroke-width:7"/>' +
    '<line x1="59" y1="92" x2="58" y2="72" class="pm {{s:triceps}}" style="stroke-width:5"/>' +
    '<circle cx="55" cy="90" r="6" class="pmf {{f:hombros}}"/>' +
    '<line x1="43" y1="48" x2="69" y2="48" class="pose-db"/>' +
    '<rect x="40" y="39" width="6" height="17" rx="2" class="pose-plate"/>' +
    '<rect x="66" y="39" width="6" height="17" rx="2" class="pose-plate"/>',
  "remo":
    '<line x1="8" y1="140" x2="192" y2="140" class="pose-ground"/>' +
    '<line x1="70" y1="106" x2="70" y2="140" class="pose-bench" style="stroke-width:3"/>' +
    '<line x1="158" y1="106" x2="158" y2="140" class="pose-bench" style="stroke-width:3"/>' +
    '<line x1="56" y1="106" x2="170" y2="106" class="pose-bench"/>' +
    '<polyline points="122,74 133,105 135,136" class="pl" style="stroke-width:8"/>' +
    '<line x1="135" y1="138" x2="150" y2="138" class="pl" style="stroke-width:5"/>' +
    '<polyline points="122,74 127,101 153,102" class="pl" style="stroke-width:8"/>' +
    '<line x1="122" y1="74" x2="74" y2="76" class="pl" style="stroke-width:11"/>' +
    '<ellipse cx="99" cy="68" rx="17" ry="6" class="pmf {{f:espalda}}"/>' +
    '<line x1="88" y1="66" x2="72" y2="68" class="pm {{s:trapecio}}" style="stroke-width:5"/>' +
    '<circle cx="59" cy="75" r="9" class="pose-head"/>' +
    '<line x1="76" y1="77" x2="78" y2="104" class="pl" style="stroke-width:6"/>' +
    '<line x1="86" y1="78" x2="86" y2="108" class="pl" style="stroke-width:7"/>' +
    '<line x1="82" y1="80" x2="82" y2="95" class="pm {{s:biceps}}" style="stroke-width:5"/>' +
    '<circle cx="84" cy="76" r="5.5" class="pmf {{f:hombros}}"/>' +
    '<line x1="79" y1="115" x2="93" y2="115" class="pose-db"/>' +
    '<rect x="72" y="107" width="6" height="16" rx="2" class="pose-plate"/>' +
    '<rect x="94" y="107" width="6" height="16" rx="2" class="pose-plate"/>',
  "plancha":
    '<line x1="8" y1="140" x2="192" y2="140" class="pose-ground"/>' +
    '<line x1="56" y1="135" x2="86" y2="135" class="pl" style="stroke-width:7"/>' +
    '<line x1="57" y1="135" x2="61" y2="107" class="pl" style="stroke-width:7"/>' +
    '<line x1="61" y1="106" x2="117" y2="112" class="pl" style="stroke-width:11"/>' +
    '<line x1="117" y1="112" x2="167" y2="131" class="pl" style="stroke-width:9"/>' +
    '<line x1="66" y1="115" x2="112" y2="120" class="pm {{s:abdomen}}" style="stroke-width:7"/>' +
    '<circle cx="117" cy="111" r="7.5" class="pmf {{f:gluteos}}"/>' +
    '<circle cx="61" cy="106" r="6" class="pmf {{f:hombros}}"/>' +
    '<line x1="52" y1="102" x2="61" y2="106" class="pl" style="stroke-width:6"/>' +
    '<circle cx="44" cy="99" r="9" class="pose-head"/>' +
    '<line x1="167" y1="131" x2="172" y2="139" class="pl" style="stroke-width:5"/>'
};

/* Tipos de servicio que la dueña puede añadir desde su panel
   (manicura, masajes, cejas, piel…). Cada uno con su icono. */
var CAT_TIPOS = [
  { id: "manicura", ic: "💅", es: "Manicura", en: "Manicure", pt: "Manicure" },
  { id: "pedicura", ic: "🦶", es: "Pedicura", en: "Pedicure", pt: "Pedicure" },
  { id: "masajes", ic: "💆", es: "Masajes", en: "Massages", pt: "Massagens" },
  { id: "cejas", ic: "👁️", es: "Cejas y pestañas", en: "Brows & lashes", pt: "Sobrancelhas e cílios" },
  { id: "piel", ic: "✨", es: "Cuidado de la piel", en: "Skin care", pt: "Cuidados com a pele" },
  { id: "depilacion", ic: "🌿", es: "Depilación", en: "Hair removal", pt: "Depilação" },
  { id: "maquillaje", ic: "💄", es: "Maquillaje", en: "Makeup", pt: "Maquiagem" },
  { id: "peluqueria", ic: "💇", es: "Peluquería", en: "Hair salon", pt: "Cabeleireiro" },
  { id: "entrenamiento", ic: "🏋️", es: "Entrenamiento personal", en: "Personal training", pt: "Personal training" },
  { id: "otro", ic: "⭐", es: "Otro servicio", en: "Other service", pt: "Outro serviço" }
];
function catTipo(id) { for (var i = 0; i < CAT_TIPOS.length; i++) if (CAT_TIPOS[i].id === id) return CAT_TIPOS[i]; return CAT_TIPOS[CAT_TIPOS.length - 1]; }
/* Categorías de servicio publicadas; si los datos son de la versión
   anterior (solo manicura y entrenamiento), se convierten aquí. */
function categoriasDe(d) {
  if (d && Array.isArray(d.categorias) && d.categorias.length) return d.categorias;
  var sv = (d && d.servicios) || {};
  return [
    { id: "manicura", tipo: "manicura", nombre: {}, servicios: sv.manicura || [] },
    { id: "entrenamiento", tipo: "entrenamiento", nombre: {}, servicios: sv.entrenamiento || [] }
  ];
}

/* ---------- Horas sueltas (citas cada 15 minutos) ----------
   Una cita se guarda como "HH:MM-HH:MM". Los bloques antiguos "08-10"
   se siguen entendiendo, así que los datos viejos no se rompen. */
var PASO_MIN = 15;
function p2(n) { return (n < 10 ? "0" : "") + n; }
function hm2m(s) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return m ? +m[1] * 60 + +m[2] : null; }
function m2hm(n) { return p2(Math.floor(n / 60)) + ":" + p2(n % 60); }
function rangeOf(id) {
  var a = /^(\d{2})-(\d{2})$/.exec(String(id || ""));
  if (a) return [+a[1] * 60, +a[2] * 60];
  var b = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(String(id || ""));
  if (b) { var x = hm2m(b[1]), y = hm2m(b[2]); if (x !== null && y !== null && y > x) return [x, y]; }
  return null;
}
/* Hora para mostrar: siempre 12 horas (a. m./p. m.; AM/PM en inglés y portugués).
   Los códigos internos (#R … 10:45-11:30) siguen en 24 h para que no haya dudas al leerlos. */
function hora12(n) {
  var L = typeof lang !== "undefined" ? lang : "es", h = Math.floor(n / 60) % 24, m = n % 60;
  return (h % 12 || 12) + ":" + p2(m) + " " + (L !== "es" ? (h < 12 ? "AM" : "PM") : (h < 12 ? "a. m." : "p. m."));
}
function rangeLabel(id) { var r = rangeOf(id); return r ? hora12(r[0]) + " – " + hora12(r[1]) : String(id || ""); }
function overlaps(a, b) { return !!(a && b && a[0] < b[1] && b[0] < a[1]); }
function fmtDur(min) { min = Math.round(min); var h = Math.floor(min / 60), r = min % 60; return h ? h + " h" + (r ? " " + r + " min" : "") : r + " min"; }
/* Minutos de un servicio: el número que pone la dueña o, si no, se lee del texto ("1 h 30 min"). */
function svcMinutes(sv) {
  if (!sv) return 60;
  var n = parseInt(sv.min, 10);
  if (n > 0) return Math.min(600, n);
  var t = String(sv.duracion || "").toLowerCase(), h = /(\d+(?:[.,]\d+)?)\s*h/.exec(t), m = /(\d+)\s*m/.exec(t), tot = 0;
  if (h) tot += Math.round(parseFloat(h[1].replace(",", ".")) * 60);
  if (m) tot += +m[1];
  if (!tot && /^\d+$/.test(t.trim())) tot = +t.trim();
  return tot > 0 ? Math.min(600, tot) : 60;
}
function horasSueltas(h) { return !!(h && h.modo === "libre"); }
function horarioDia(h) {
  var a = hm2m(h && h.abre) , c = hm2m(h && h.cierra);
  if (a === null) a = 600; if (c === null || c <= a) c = 1140;
  return [a, c];
}

/* Fecha en formato de EE. UU.: día de la semana + mm/dd/aaaa. */
function fechaUS(d, conDia) {
  var num = p2(d.getMonth() + 1) + "/" + p2(d.getDate()) + "/" + d.getFullYear();
  if (!conDia) return num;
  var L = typeof lang !== "undefined" ? lang : "es";
  var w = d.toLocaleDateString(L === "en" ? "en-US" : L === "pt" ? "pt-BR" : "es-US", { weekday: "long" });
  return w.charAt(0).toUpperCase() + w.slice(1) + " " + num;
}
