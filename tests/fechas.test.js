// Tests del motor de días hábiles chilenos (extraído de index.html)
// Ejecutar: node tests/fechas.test.js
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

console.log("— Feriados —");
check("Pascua 2027 = 2027-03-28", pascua(2027).toISOString().slice(0, 10), "2027-03-28");
check("Viernes Santo 2027 en feriados", feriados(2027).includes("2027-03-26"), true);
check("21-05-2027 es feriado (no hábil)", esHabil("2027-05-21"), false);
check("18-09-2027 es feriado (no hábil)", esHabil("2027-09-18"), false);
check("12-oct-2027 (miércoles) se mueve al lunes 18-oct", feriados(2027).includes("2027-10-18"), true);

console.log("— Caso de uso del issue #1 (ingreso jue 24-dic-2026) —");
check("admisibilidad +5 d.h. = 2027-01-04 (salta Navidad y Año Nuevo)", sumaHabiles("2026-12-24", 5), "2027-01-04");
check("pronunciamiento +25 d.h. = 2027-02-01", sumaHabiles("2026-12-24", 25), "2027-02-01");
check("SEREMI +40 d.h. desde 2027-02-01 = 2027-03-30", sumaHabiles("2027-02-01", 40), "2027-03-30");

console.log("— Casos borde —");
check("ingreso viernes 18-dic-2026: +5 d.h. = 2026-12-28", sumaHabiles("2026-12-18", 5), "2026-12-28");
check("los plazos corren desde el día siguiente", sumaHabiles("2026-12-21", 1), "2026-12-22");

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
