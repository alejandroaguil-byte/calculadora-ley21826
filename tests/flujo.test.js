// Tests funcionales de flujo de la calculadora (oleada 6 + cierre v1).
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
  "tipoHint","revisorHint","recField","avisoEspeciales","errorFecha","hintRapido","calcBtn","ctaExplicacion","ctaBox",
  "formExpediente"];
const els = {};
for (const id of ids) els[id] = makeEl(id);
els.tipo.value = defaultSelectValue("tipo");
els.recTipo.value = defaultSelectValue("recTipo");
els.region.value = "";
els.ingreso.value = "";

const alertCalls = [];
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
  document, window, console, alert: (m) => { alertCalls.push(m); }, encodeURIComponent, Intl, Date, Math, JSON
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
function resHead() {
  const m = els.resCard.innerHTML.match(/<div class="res-head">([\s\S]*?)<\/div>/);
  return m ? m[1] : "";
}
function boxesFueraDeDetails() {
  const visible = els.resCard.innerHTML.replace(/<details[\s\S]*?<\/details>/g, "");
  return (visible.match(/class="aviso-(?:warn|info)"/g) || []).length;
}
const hoySantiago = run("fechaHoySantiago()");
function masAnios(iso, anios) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y + anios, m - 1, d)).toISOString().slice(0, 10);
}
const fechaFutura = masAnios(hoySantiago, 3); // N22: relativa a hoy, nunca fija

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

// (b) tipo 15 (con revisor) incluye la advertencia del informe al ingreso, UNA sola vez
setCalc("permiso_revisor", "2026-07-01", "");
const AVISO = "El plazo reducido (15/30 d.h.) SOLO aplica si el informe favorable del revisor independiente está acompañado al ingreso del expediente. Si lo obtuviste después, tu plazo es el general. Confirma en tu expediente la fecha del informe antes de confiar en el cálculo reducido";
check("(b) tipo permiso_revisor (15 d.h.) incluye advertencia del informe al ingreso en el resultado",
  els.resCard.innerHTML.includes(AVISO));
check("(b/G2) AVISO_REVISOR aparece UNA sola vez en el resultado (sin duplicación)",
  els.resCard.innerHTML.split(AVISO).length - 1 === 1);
check("(b/G2) el hint duplicado del revisor ya no existe en el formulario",
  !html.includes('id="revisorHint"') && els.revisorHint.textContent === "");
check("(b) resultado 15 d.h. muestra 15 días hábiles de pronunciamiento",
  els.resCard.innerHTML.includes("(15 días hábiles)"));
setCalc("permiso_carga_mayor_revisor", "2026-07-01", "");
check("(b) tipo 30 d.h. también incluye la advertencia inline", els.resCard.innerHTML.includes(AVISO));

// (c) H1: tabla comparativa de 1 fila y nota interna eliminadas; referencia mantiene 40 días hábiles SEREMI
check("(c/H1) sin tabla comparativa de 1 fila ni nota interna; referencia mantiene 40 días hábiles SEREMI",
  !html.includes("no se verificaron en esta revisión") && !html.includes("<table>") && html.includes("40 días hábiles dentro del marco de lo pedido"));
check("(c) sin el texto erróneo «40 días corridos ... anterior»",
  !html.includes("40 días corridos (LGUC art. 118 bis letra f anterior)"));
check("(c) sin tachado en la celda del régimen anterior SEREMI",
  !/<td class="antiguo">40 días hábiles \(LGUC art\. 118 bis letra f, régimen anterior\)<\//.test(html));

// (d) footer NO contiene «Ley 21.243» (N15: cita incorrecta verificada en BCN)
const footer = (html.match(/<footer>([\s\S]*?)<\/footer>/) || ["", ""])[1];
check("(d) footer no contiene «Ley 21.243»", !footer.includes("Ley 21.243") && !html.includes("Ley 21.243"));
check("(d) footer cita BCN de la LGUC (idNorma 13560)",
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
  els.resCard.innerHTML.includes("Recepción definitiva (Obra menor)") && els.resCard.innerHTML.includes("15 días hábiles"));
setCalc("recepcion_definitiva", "2026-07-01", "", "permiso_revisor");
check("G3: recepción con característica de revisor NO muestra el AVISO_REVISOR (no aplica)",
  !els.resCard.innerHTML.includes(AVISO));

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
setCalc("permiso_general", fechaFutura, "");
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
const avisoEspeciales = (html.match(/<div class="aviso-warn" id="avisoEspeciales"[^>]*>([\s\S]*?)<\/div>/) || ["", ""])[1];
check("N2: advertencia cita Leyes 20.898/20.234, art. 119 bis, cambio de destino, catástrofe e IMIV",
  avisoEspeciales.includes("Leyes 20.898 y 20.234") &&
  avisoEspeciales.includes("declaraciones juradas (art. 119 bis LGUC)") &&
  avisoEspeciales.includes("cambio de destino (art. 5.1.4 N°4 OGUC)") &&
  avisoEspeciales.includes("zonas de catástrofe (art. 116 bis D LGUC)") &&
  avisoEspeciales.includes("IMIV (art. 172 LGUC)"));
check("N15: advertencia N2 ya NO menciona el art. 5° transitorio ni el DFL 458",
  !avisoEspeciales.includes("art. 5° transitorio") && !avisoEspeciales.includes("DFL 458"));
check("N2: advertencia cierra con la línea de procedimientos no cubiertos",
  avisoEspeciales.includes("Otros procedimientos especiales no están cubiertos: consulta su plazo con la DOM o un profesional"));
check("N2: no afirma concesiones art. 2.2.8 ni «calidades de edificación» sin verificar",
  !html.includes("concesiones (art. 2.2.8)") && !html.includes("calidades de edificación"));

/* ================= CIERRE v1: condiciones Gemini ================= */
console.log("— N20: click en calcBtn y submit del form —");
run("usarEjemplo()");
check("N20 setup: usarEjemplo deja esEjemplo=true", getLet("esEjemplo") === true);
els.ingreso.value = "2026-07-01";
els.tipo.value = "permiso_general";
// el navegador pasa un MouseEvent (objeto truthy) al handler de click
els.calcBtn.listeners.click.forEach(fn => fn({ type: "click", isTrusted: true }));
check("(a/N20) click en calcBtn (MouseEvent truthy) NO deja esEjemplo activo", getLet("esEjemplo") === false);
check("(a/N20) resultado tras click no es «de EJEMPLO»",
  els.resultado.style.display === "block" && !els.resCard.innerHTML.includes("Resultado de EJEMPLO"));
check("(a/N20) click en calcBtn sí calcula (2 etapas)",
  (els.resCard.innerHTML.match(/class="etapa"/g) || []).length === 2);

els.ingreso.value = "";
let prevented = false;
els.formExpediente.listeners.submit.forEach(fn => fn({ preventDefault() { prevented = true; } }));
check("(b) submit del form llama preventDefault()", prevented === true);
els.ingreso.value = "2026-07-01";
prevented = false;
els.formExpediente.listeners.submit.forEach(fn => fn({ preventDefault() { prevented = true; } }));
check("(b) submit del form calcula igual que el botón",
  els.resultado.style.display === "block" && (els.resCard.innerHTML.match(/class="etapa"/g) || []).length === 2);
check("(b) el form existe con novalidate y el botón es type=button (sin doble disparo)",
  /<form novalidate id="formExpediente">/.test(html) && /<button class="btn" id="calcBtn" type="button">/.test(html));
check("(b) ya no hay listener keydown de Enter en #ingreso",
  !script.includes('addEventListener("keydown"') && !script.includes("keydown"));

console.log("— G1: pre-vigencia antes del rango —");
setCalc("permiso_general", "2025-12-15", "");
check("(c/G1) 2025-12-15 muestra bloque de régimen anterior",
  els.resCard.innerHTML.includes("Tu expediente se ingresó ANTES de la vigencia de la Ley 21.826 (24-06-2026)"));
check("(c/G1) 2025-12-15 NO muestra error de rango/calendario",
  els.errorFecha.textContent === "" && !els.resCard.innerHTML.includes("Fecha fuera del rango"));
check("(c/G1) resultado visible con el bloqueo y sin etapas",
  els.resultado.style.display === "block" && !els.resCard.innerHTML.includes('class="etapa"'));

console.log("— G8: fecha vacía e inexistente con error inline —");
const alertsAntes = alertCalls.length;
els.ingreso.value = "";
run("calcular()");
check("(d/G8) fecha vacía muestra error inline en #errorFecha",
  els.errorFecha.textContent === "Ingresa la fecha de ingreso del expediente" && els.errorFecha.style.display === "block");
check("(d/G8) fecha vacía NO usa alert()", alertCalls.length === alertsAntes);
check("(d/G8) fecha vacía oculta el resultado", els.resultado.style.display === "none");
check("(d/G8) el script no contiene ningún alert(", !/<script>[\s\S]*?\balert\(/.test(html));
els.ingreso.value = "2026-09-31";
run("calcular()");
check("(e/G8) 2026-09-31 → «Esa fecha no existe en el calendario»",
  els.errorFecha.textContent === "Esa fecha no existe en el calendario");
check("(e/G8) 2026-09-31 oculta el resultado", els.resultado.style.display === "none");
let crash = null;
try { els.ingreso.value = "2026-13-40"; run("calcular()"); } catch (e) { crash = e; }
check("(e/G8) 2026-13-40 → mismo error, sin crash",
  crash === null && els.errorFecha.textContent === "Esa fecha no existe en el calendario", crash && crash.message);

console.log("— G7: proyección con fecha futura —");
setCalc("permiso_general", fechaFutura, "");
check("(f/G7) res-head dice «PROYECCIÓN para un ingreso el …»",
  resHead().includes("PROYECCIÓN para un ingreso el"), resHead());
check("(f/G7) mensaje de WhatsApp agrega «[PROYECCIÓN con fecha futura]»",
  ctaDecoded().includes("[PROYECCIÓN con fecha futura]"), ctaDecoded());

console.log("— G9: recepción definitiva con característica —");
setCalc("recepcion_definitiva", "2026-07-01", "", "obra_menor");
check("(g/G9) res-head de recepción obra menor dice «Recepción definitiva (Obra menor)»",
  resHead().includes("Recepción definitiva (Obra menor)"), resHead());
check("(g/G9) el mensaje de WhatsApp usa la misma etiqueta",
  ctaDecoded().includes("tipo de trámite: Recepción definitiva (Obra menor)"), ctaDecoded());
check("(G3) recepción no habla de «permiso» en la etapa de pronunciamiento",
  !/pronunciamiento[\s\S]{0,40}permiso/i.test(els.resCard.innerHTML.replace(/<details[\s\S]*?<\/details>/g, "")));
check("(G3) recepción funda el plazo en el art. 144 LGUC",
  els.resCard.innerHTML.includes("art. 144 LGUC") ||
  html.includes("característica del proyecto (art. 144 LGUC)"));

console.log("— G2: jerarquía móvil con <details> —");
setCalc("permiso_general", "2026-07-01", "");
const resG2 = els.resCard.innerHTML;
check("(h/G2) el resultado contiene <details class=\"notas\">",
  /<details class="notas">/.test(resG2));
check("(h/G2) summary con contador dinámico «Notas y advertencias legales (n)»",
  /<summary>Notas y advertencias legales \((\d+)\)<\/summary>/.test(resG2));
const nNotas = +(resG2.match(/Notas y advertencias legales \((\d+)\)/) || [0, 0])[1];
const boxesDentro = (resG2.match(/class="aviso-(?:warn|info)"/g) || []).length;
check("(h/G2) el contador n coincide con las cajas dentro de <details>", nNotas === boxesDentro && nNotas >= 5,
  `n=${nNotas}, cajas=${boxesDentro}`);
check("(h/G2) las notas legales quedan DENTRO de <details> (fuera del bloque visible)",
  resG2.indexOf("<details") < resG2.indexOf("Este cálculo cubre SOLO la primera revisión"));
check("(i/G2) cajas de alerta visibles fuera de <details> ≤ 2", boxesFueraDeDetails() <= 2, String(boxesFueraDeDetails()));
setCalc("permiso_revisor", "2026-08-01", "chillan"); // inhábil + territorio + revisor
check("(i/G2) caso con múltiples avisos: cajas visibles fuera de <details> ≤ 2",
  boxesFueraDeDetails() <= 2, `${boxesFueraDeDetails()} visibles de ${(els.resCard.innerHTML.match(/class="aviso-(?:warn|info)"/g) || []).length} totales`);
check("(i/G2) las 2 fechas se muestran en bloques .etapa con .fecha",
  (els.resCard.innerHTML.match(/class="etapa"/g) || []).length === 2 &&
  (els.resCard.innerHTML.match(/<div class="fecha">/g) || []).length === 2);

console.log("— G4 / G5 / G6: textos jurídicos unificados —");
check("G4: footer dice «Calendario de feriados verificado 2026–2035»",
  footer.includes("Calendario de feriados verificado 2026–2035"));
check("G4: aviso M4 usa el mismo rango «calendario de feriados verificado 2026–2035»",
  script.includes("fuera del calendario de feriados verificado 2026–2035"));
check("G4: el footer ya no dice «2026 y 2027»", !footer.includes("feriados publicados de 2026 y 2027"));
check("G5: tabla comparativa sin las filas no verificadas",
  !html.includes("la mitad (Ley 21.718)") && !html.includes("30 días corridos</td>") && !html.includes("60 días corridos</td>"));
check("G6/N21: cómputo fundado en Ley 19.880 art. 25 inc. 2 y art. 48 Código Civil",
  res.includes("el día 1 es el día hábil siguiente (Ley 19.880 art. 25 inc. 2 y art. 48 del Código Civil)"));
check("G6/N21: ya no existe la frase errónea «el cómputo se inicia desde ese día»",
  !html.includes("el cómputo se inicia desde ese día"));
setCalc("permiso_general", "2026-08-01", ""); // sábado → inhábil
check("G6/N21: aviso de ingreso inhábil dice «desde el día siguiente a ese día hábil»",
  els.resCard.innerHTML.includes("El plazo se cuenta desde el día siguiente a ese día hábil"));

/* ---------- (j) N22: fechas futuras relativas a hoy ---------- */
console.log("— N22: fechas relativas a hoy —");
check("(j/N22) el test usa una fecha futura relativa (hoy Santiago + 3 años), no fija",
  fechaFutura > hoySantiago && fechaFutura < masAnios(hoySantiago, 4) && !html.includes("2030-01-15"));
setCalc("permiso_general", fechaFutura, "");
check("(j/N22) la fecha relativa produce el resultado de proyección",
  els.resultado.style.display === "block" && resHead().includes("PROYECCIÓN"));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
