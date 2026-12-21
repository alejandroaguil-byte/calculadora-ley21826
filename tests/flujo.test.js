// Tests funcionales de flujo de la calculadora (N10, oleada 6).
// Ejecutar: node tests/flujo.test.js
// Sin jsdom: mini-mock de document/window + vm sobre el <script> real de index.html.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) { console.error("FAIL: no se pudo extraer el <script> de index.html"); process.exit(1); }
const script = scriptMatch[1];

let passed = 0, failed = 0;
function check(nombre, ok, detalle) {
  if (ok) { passed++; console.log(`  ✓ ${nombre}`); }
  else { failed++; console.error(`  ✗ ${nombre}${detalle ? ": " + detalle : ""}`); }
}

/* ---------- mini-mock DOM ---------- */
function defaultSelectValue(id) {
  const m = html.match(new RegExp(`<select id="${id}">([\\s\\S]*?)</select>`));
  if (!m) return "";
  const o = m[1].match(/<option(?:\s+value="([^"]*)")?/);
  return o ? (o[1] || "") : "";
}
function makeEl(id) {
  return {
    id, value: "", innerHTML: "", textContent: "", href: "", className: "",
    style: {}, listeners: {},
    addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
    setAttribute() {}, focus() {}, scrollIntoView() {}, appendChild() {},
    querySelector() { return null; },
    closest() { return { querySelector: () => null, appendChild() {} }; }
  };
}
const ids = ["tipo","ingreso","region","recTipo","resultado","resCard","ctaBtn","ctaDirecto",
  "tipoHint","revisorHint","recField","avisoEspeciales","errorFecha","hintRapido","calcBtn","ctaExplicacion","ctaBox"];
const els = {};
for (const id of ids) els[id] = makeEl(id);
els.tipo.value = defaultSelectValue("tipo");
els.recTipo.value = defaultSelectValue("recTipo");
els.region.value = "";
els.ingreso.value = "";

const document = {
  getElementById(id) { return els[id] || null; },
  querySelectorAll(sel) {
    if (sel === 'input[type="date"]') return [els.ingreso];
    if (sel === ".error-fecha") return [els.errorFecha];
    return [];
  },
  createElement() { return makeEl("tmp"); }
};
const window = { matchMedia: () => ({ matches: false }) };
const sandbox = {
  document, window, console, alert: () => {}, encodeURIComponent, Intl, Date, Math, JSON
};
vm.createContext(sandbox);
vm.runInContext(script, sandbox);
const run = (code) => vm.runInContext(code, sandbox);
const getLet = (name) => vm.runInContext(name, sandbox);
function setCalc(tipo, ingreso, region, recTipo) {
  els.tipo.value = tipo;
  els.ingreso.value = ingreso;
  els.region.value = region || "";
  if (recTipo) els.recTipo.value = recTipo;
  run("toggleRec()");
  run("calcular()");
}
function ctaDecoded() {
  return decodeURIComponent(els.ctaBtn.href.split("text=")[1] || "");
}

/* ---------- (a)-(d) N10 ---------- */
console.log("— N10: flujo real con DOM simulado —");

// (a) ingreso 2026-03-15 (anterior a vigencia) => aviso régimen anterior y SIN etapas
setCalc("permiso_general", "2026-03-15", "");
check("(a) 2026-03-15 muestra aviso de régimen anterior",
  els.resCard.innerHTML.includes("Tu expediente se ingresó ANTES de la vigencia de la Ley 21.826 (24-06-2026)"));
check("(a) 2026-03-15 NO produce etapas", !els.resCard.innerHTML.includes('class="etapa"'));
check("(a) resultado visible con el bloqueo", els.resultado.style.display === "block");
check("(a/N18) CTA de caso no admisible no dice «calculé»",
  !ctaDecoded().includes("calculé") && ctaDecoded().includes("Datos del caso consultado"),
  ctaDecoded());

// (b) tipo 15 (con revisor) incluye la advertencia del informe al ingreso
setCalc("permiso_revisor", "2026-07-01", "");
const AVISO = "El plazo reducido (15/30 d.h.) SOLO aplica si el informe favorable del revisor independiente está acompañado al ingreso del expediente. Si lo obtuviste después, tu plazo es el general. Confirma en tu expediente la fecha del informe antes de confiar en el cálculo reducido";
check("(b) tipo permiso_revisor (15 d.h.) incluye advertencia del informe al ingreso en el resultado",
  els.resCard.innerHTML.includes(AVISO));
check("(b) hint del revisor usa el texto exacto", els.revisorHint.textContent === AVISO);
check("(b) resultado 15 d.h. muestra 15 días hábiles de pronunciamiento",
  els.resCard.innerHTML.includes("(15 días hábiles)"));
setCalc("permiso_carga_mayor_revisor", "2026-07-01", "");
check("(b) tipo 30 d.h. también incluye la advertencia inline", els.resCard.innerHTML.includes(AVISO));

// (c) fila SEREMI del régimen anterior dice «hábiles»
const filaM10 = "40 días hábiles (LGUC art. 118 bis letra f, régimen anterior)";
check("(c) fila M10 SEREMI régimen anterior dice 40 días hábiles", html.includes(filaM10));
check("(c) sin el texto erróneo «40 días corridos ... anterior»",
  !html.includes("40 días corridos (LGUC art. 118 bis letra f anterior)"));
check("(c) sin tachado en la celda del régimen anterior SEREMI",
  !/<td class="antiguo">40 días hábiles \(LGUC art\. 118 bis letra f, régimen anterior\)<\//.test(html));

// (d) footer NO contiene «Ley 21.243» (N15: cita incorrecta verificada en BCN)
const footer = (html.match(/<footer>([\s\S]*?)<\/footer>/) || ["", ""])[1];
check("(d) footer no contiene «Ley 21.243»", !footer.includes("Ley 21.243") && !html.includes("Ley 21.243"));
check("(d) footer cita BCN de la LGUC (idNorma 13560) para el art. 5° transitorio",
  footer.includes("bcn.cl/leychile/Navegar?idNorma=13560"));
check("(d) footer cita BCN de la Ley 20.898 (idNorma 1087285)",
  footer.includes("bcn.cl/leychile/Navegar?idNorma=1087285"));

/* ---------- M3 / N6 ---------- */
console.log("— M3 / N6: selects sin duplicados —");
const tipoBlock = (html.match(/<select id="tipo">([\s\S]*?)<\/select>/) || ["", ""])[1];
const tipoOpts = [...tipoBlock.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
check("M3: select tipo tiene 7 opciones", tipoOpts.length === 7, JSON.stringify(tipoOpts));
check("M3: valores únicos", new Set(tipoOpts).size === 7, JSON.stringify(tipoOpts));
check("M3: sin optgroups duplicando categorías", !html.includes("<optgroup"));
check("M3: valores descriptivos presentes",
  ["permiso_general","permiso_revisor","permiso_carga_mayor","permiso_carga_mayor_revisor","obra_menor","fusion","recepcion_definitiva"]
    .every(v => tipoOpts.includes(v)));
const recBlock = (html.match(/<select id="recTipo">([\s\S]*?)<\/select>/) || ["", ""])[1];
const recOpts = [...recBlock.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
check("N6: sub-select de recepción definitiva NO ofrece fusión",
  !recOpts.includes("fusion") && !/fusión/i.test(recBlock), JSON.stringify(recOpts));
check("N6: sub-select conserva las 5 características restantes", recOpts.length === 5, JSON.stringify(recOpts));
setCalc("recepcion_definitiva", "2026-07-01", "", "obra_menor");
check("M3/N6: recepción definitiva usa la característica (obra menor → 15 d.h.)",
  els.resCard.innerHTML.includes("Recepción definitiva") && els.resCard.innerHTML.includes("(15 días hábiles)"));
setCalc("recepcion_definitiva", "2026-07-01", "", "permiso_revisor");
check("N3: recepción con característica de revisor incluye la advertencia inline",
  els.resCard.innerHTML.includes(AVISO));

/* ---------- M7 completa ---------- */
console.log("— M7 completa: marca EJEMPLO persistente hasta recalcular —");
run("usarEjemplo()");
check("M7: ejemplo activa esEjemplo=true", getLet("esEjemplo") === true);
check("M7: resultado muestra «Resultado de EJEMPLO»",
  els.resCard.innerHTML.includes("Resultado de EJEMPLO"));
els.region.value = "chillan";
run("invalidarAlEditar()");
check("M7: editar región oculta el resultado", els.resultado.style.display === "none");
check("M7: editar región NO borra esEjemplo", getLet("esEjemplo") === true);
check("M7: CTA sincronizado conserva marca EJEMPLO",
  ctaDecoded().includes("EJEMPLO — datos de demostración"));
run("calcular()"); // recálculo manual
check("M7: recálculo manual limpia esEjemplo", getLet("esEjemplo") === false);
check("M7: resultado tras recálculo manual ya no es EJEMPLO",
  els.resultado.style.display === "block" && !els.resCard.innerHTML.includes("Resultado de EJEMPLO"));

/* ---------- N7 / N4 / N5 / N11 / N19 / N8 ---------- */
console.log("— N7, N4, N5, N11, N19, N8 —");
setCalc("permiso_general", "2030-01-15", "");
check("N7: fecha futura muestra advertencia de PROYECCIÓN hipotética",
  els.resCard.innerHTML.includes("Fecha de ingreso FUTURA: este cálculo es una PROYECCIÓN hipotética, no un expediente ingresado"));

setCalc("permiso_general", "2026-07-01", "");
const res = els.resCard.innerHTML;
check("N4: sello FECHA LÍMITE DE PRONUNCIAMIENTO presente",
  res.includes("FECHA LÍMITE DE PRONUNCIAMIENTO") && !res.includes("SIN RESOLUCIÓN"));
check("N4: texto del silencio condicionado y con verificación en expediente/DOM",
  res.includes("Si a esta fecha la DOM NO ha emitido permiso ni observaciones (verifica en tu expediente o con la DOM), puedes hacer valer el silencio administrativo negativo mediante presentación expresa"));
check("N5: nota EMISIÓN vs NOTIFICACIÓN presente",
  res.includes("EMISIÓN vs NOTIFICACIÓN") && res.includes("fecha de ingreso como único hito"));
check("N11: nota de prórroga por día inhábil (art. 190 inc. 2) presente",
  res.includes("Si un vencimiento cae en día inhábil, se prorroga al primer día hábil siguiente (LGUC art. 190 inc. 2)"));
check("N19: habla de «resolución de la SEREMI» al resolver",
  res.includes("resolución de la SEREMI") && !res.includes("de resolución SEREMI"));
check("N19: habla de «reclamación ante la SEREMI» al interponer",
  res.includes("interponer la reclamación ante la SEREMI"));
check("N8: explicación del CTA declara los datos enviados y los no enviados",
  html.includes("Se envían: el tipo de trámite, la fecha ingresada y la región si la elegiste. No se envía tu nombre ni ningún otro dato."));

/* ---------- N2: advertencia de procedimientos especiales ---------- */
console.log("— N2: excepciones verificadas —");
check("N2: advertencia cita Leyes 20.898/20.234 y art. 5° transitorio de la LGUC (DFL 458)",
  html.includes("regularizaciones simplificadas (Leyes 20.898 y 20.234)") &&
  html.includes("regularización del art. 5° transitorio de la LGUC (DFL 458 de 1975)"));
check("N2: advertencia cita IMIV (art. 172 LGUC) y DDU 555 tablas 2 y 3",
  html.includes("IMIV (art. 172 LGUC)") && html.includes("cambio de destino (art. 5.1.4 N°4 OGUC)") && html.includes("DDU 555, tablas 2 y 3, y sección 4"));
check("N2: no afirma concesiones art. 2.2.8 ni «calidades de edificación» sin verificar",
  !html.includes("concesiones (art. 2.2.8)") && !html.includes("calidades de edificación"));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
