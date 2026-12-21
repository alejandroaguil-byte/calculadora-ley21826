// Tests del motor de días hábiles chilenos (extraído de index.html)
// Ejecutar: node tests/fechas.test.js
// Fuentes: Ley 2.977, 19.668, 20.148, 20.299, 21.357, 20.983 (BCN)
// + calendarios publicados 2026 (feriadoshoy/calendarioescolar) y 2027 (calculadorachile)
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const m = html.match(/\/\* =+ FERIADOS CHILENOS =+ \*\/([\s\S]*?)\/\* =+ LÓGICA PRINCIPAL =+ \*\//);
if (!m) { console.error("FAIL: no se pudo extraer el motor de fechas del HTML"); process.exit(1); }
eval(m[1]);

let passed = 0, failed = 0;
function check(nombre, real, esperado) {
  if (JSON.stringify(real) === JSON.stringify(esperado)) { passed++; console.log(`  ✓ ${nombre}`); }
  else { failed++; console.error(`  ✗ ${nombre}: esperado ${JSON.stringify(esperado)}, obtenido ${JSON.stringify(real)}`); }
}

console.log("— Feriados fijos —");
check("Pascua 2027 = 2027-03-28", pascua(2027).toISOString().slice(0, 10), "2027-03-28");
check("Viernes Santo 2027 en feriados", feriados(2027).includes("2027-03-26"), true);
check("21-05-2027 es feriado (no hábil)", esHabil("2027-05-21"), false);
check("18-09-2027 es feriado (no hábil)", esHabil("2027-09-18"), false);

console.log("— Ley 19.668 (traslado 29-jun y 12-oct) —");
check("12-oct-2027 cae martes → feriado lunes 11 (NO el 18)", esHabil("2027-10-11"), false);
check("12-oct-2027 (martes) es día HÁBIL tras el traslado", esHabil("2027-10-12"), true);
check("29-jun-2027 cae martes → feriado lunes 28-jun", esHabil("2027-06-28"), false);
check("29-jun-2027 (martes) es día HÁBIL tras el traslado", esHabil("2027-06-29"), true);
check("29-jun-2026 cae lunes → sin traslado, feriado el 29", esHabil("2026-06-29"), false);
check("12-oct-2026 cae lunes → sin traslado", esHabil("2026-10-12"), false);
check("regla viernes: 29-jun-2035 cae viernes → lunes semana siguiente 2-jul",
  feriados(2035).includes("2035-07-02") && !feriados(2035).includes("2035-06-29"), true);

console.log("— Ley 21.357 (21-jun solsticio, SIN traslado) —");
check("21-jun-2026 (domingo) es el feriado, sin traslado", esHabil("2026-06-21"), false);
check("22-jun-2026 (lunes) es HÁBIL (no se traslada)", esHabil("2026-06-22"), true);
check("21-jun-2027 (lunes) es feriado", esHabil("2027-06-21"), false);

console.log("— Ley 20.299 (31-oct fijo, SIN traslado) —");
check("31-oct-2026 (sábado) es el feriado", esHabil("2026-10-31"), false);
check("2-nov-2026 (lunes) es HÁBIL (no se traslada)", esHabil("2026-11-02"), true);
check("31-oct-2027 (domingo) es el feriado, sin traslado", esHabil("2027-10-31"), false);

console.log("— Ley 20.983 (condicionales) —");
check("17-sep-2027 feriado (18-sáb y 19-dom)", esHabil("2027-09-17"), false);
check("17-sep-2026 es HÁBIL (18-jun-sep cae viernes, no aplica)", esHabil("2026-09-17"), true);
check("2-ene-2023 feriado (1-ene-2023 domingo)", esHabil("2023-01-02"), false);
check("2-ene-2024 (martes, 1-ene lunes) es HÁBIL (condicional no aplica)", esHabil("2024-01-02"), true);

console.log("— Caso de uso del issue #1 (ingreso jue 24-dic-2026) —");
check("admisibilidad +5 d.h. = 2027-01-04 (salta Navidad y Año Nuevo)", sumaHabiles("2026-12-24", 5), "2027-01-04");
check("pronunciamiento +25 d.h. = 2027-02-01", sumaHabiles("2026-12-24", 25), "2027-02-01");
check("SEREMI +40 d.h. desde 2027-02-01 = 2027-03-30", sumaHabiles("2027-02-01", 40), "2027-03-30");

console.log("— Casos borde —");
check("ingreso viernes 18-dic-2026: +5 d.h. = 2026-12-28", sumaHabiles("2026-12-18", 5), "2026-12-28");
check("los plazos corren desde el día siguiente", sumaHabiles("2026-12-21", 1), "2026-12-22");
check("caso issue #3: +5 d.h. desde vie 8-oct-2027 = 2027-10-18 (salta lun 11 feriado, mar 12 hábil)",
  sumaHabiles("2027-10-08", 5), "2027-10-18");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
