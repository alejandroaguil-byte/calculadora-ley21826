// Tests del motor de días hábiles chilenos (extraído de index.html)
// Ejecutar: node tests/fechas.test.js
// Fuentes: Ley 2.977, 19.668, 20.148, 20.299, 21.357, 20.983, 20.215 (Código del
// Trabajo art. 35 ter), 20.768 y 20.663 (BCN); fechas de solsticio: USNO
// (aa.usno.navy.mil/api/seasons?year=YYYY&tz=-4); calendarios publicados 2026 y 2027.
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

console.log("— Ley 21.357 (solsticio de invierno astronómico, SIN traslado) —");
check("21-jun-2026 (domingo) es el feriado, sin traslado", esHabil("2026-06-21"), false);
check("22-jun-2026 (lunes) es HÁBIL (no se traslada)", esHabil("2026-06-22"), true);
check("21-jun-2027 (lunes) es feriado", esHabil("2027-06-21"), false);

console.log("— Ley 20.299 (31-oct: traslado si cae mar/mié; fijo en otros días) —");
check("31-oct-2026 (sábado) es el feriado", esHabil("2026-10-31"), false);
check("2-nov-2026 (lunes) es HÁBIL (no se traslada)", esHabil("2026-11-02"), true);
check("31-oct-2027 (domingo) es el feriado, sin traslado", esHabil("2027-10-31"), false);

console.log("— Ley 20.983 y Ley 20.215 art. 35 ter (condicionales de septiembre) —");
check("17-sep-2027 feriado (18-sáb y 19-dom, Ley 20.983)", esHabil("2027-09-17"), false);
check("17-sep-2026 es HÁBIL (18-sep cae viernes, no aplica)", esHabil("2026-09-17"), true);
check("2-ene-2023 feriado (1-ene-2023 domingo)", esHabil("2023-01-02"), false);
check("2-ene-2024 (martes, 1-ene lunes) es HÁBIL (condicional no aplica)", esHabil("2024-01-02"), true);

console.log("— Ley 20.768 y Ley 20.663 (feriados territoriales) —");
check("20-ago-2026 es feriado en Chillán/Chillán Viejo (Ley 20.768)", esHabil("2026-08-20", "chillan"), false);
check("20-ago-2026 es HÁBIL sin feriado territorial seleccionado", esHabil("2026-08-20"), true);
check("20-ago-2026 es HÁBIL en Arica y Parinacota (no aplica Ley 20.768)", esHabil("2026-08-20", "arica"), true);
check("7-jun-2026 cae domingo (feriado territorial de Arica no altera el cálculo)", esHabil("2026-06-07", "arica"), false);
check("7-jun-2027 (lunes) es feriado en Arica y Parinacota (Ley 20.663)", esHabil("2027-06-07", "arica"), false);
check("7-jun-2027 (lunes) es HÁBIL fuera de Arica y Parinacota", esHabil("2027-06-07"), true);
check("C7: Chillán, ingreso 13-ago-2026 +5 d.h. = 21-ago (salta el 20-ago)", sumaHabiles("2026-08-13", 5, "chillan"), "2026-08-21");
check("C7: mismo trámite sin feriado territorial +5 d.h. = 20-ago", sumaHabiles("2026-08-13", 5), "2026-08-20");
check("C7: Arica, ingreso 4-jun-2027 +5 d.h. = 14-jun (salta el lun 7-jun)", sumaHabiles("2027-06-04", 5, "arica"), "2027-06-14");
check("C7: mismo trámite sin feriado territorial +5 d.h. = 11-jun", sumaHabiles("2027-06-04", 5), "2027-06-11");

console.log("— Ley 20.215 art. 35 ter (Código del Trabajo: 17-sep y 20-sep) —");
check("17-sep-2029 feriado (18-sep martes y 19-sep miércoles)", esHabil("2029-09-17"), false);
check("20-sep-2030 feriado (18-sep miércoles y 19-sep jueves)", esHabil("2030-09-20"), false);
check("C8: ingreso 10-sep-2029 +5 d.h. = 20-sep (salta 17/18/19)", sumaHabiles("2029-09-10", 5), "2029-09-20");
check("C8: ingreso 11-sep-2030 +5 d.h. = 23-sep (salta 18/19/20)", sumaHabiles("2030-09-11", 5), "2030-09-23");

console.log("— Ley 20.299 art. 2 (traslado del 31-oct) —");
check("2028: 31-oct cae martes → feriado viernes 27-oct", esHabil("2028-10-27"), false);
check("2028: 31-oct (martes) es HÁBIL tras el traslado al 27-oct", esHabil("2028-10-31"), true);
check("C9: ingreso 20-oct-2028 +5 d.h. = 30-oct (salta el viernes 27 feriado)", sumaHabiles("2028-10-20", 5), "2028-10-30");
check("2029: 31-oct cae miércoles → feriado viernes 2-nov", esHabil("2029-11-02"), false);
check("2029: 31-oct (miércoles) es HÁBIL tras el traslado al 2-nov", esHabil("2029-10-31"), true);
check("2030: 31-oct cae jueves → queda fijo el 31-oct", esHabil("2030-10-31"), false);

console.log("— Ley 21.357 (solsticio de invierno, fecha astronómica USNO) —");
check("20-jun-2028 es feriado (solsticio 20-jun-2028 16:02 UTC-4)", esHabil("2028-06-20"), false);
check("21-jun-2028 (miércoles) es HÁBIL (el solsticio fue el 20)", esHabil("2028-06-21"), true);
check("20-jun-2029 es feriado (solsticio 20-jun-2029)", esHabil("2029-06-20"), false);
check("20-jun-2033 (lunes) es feriado (solsticio 20-jun-2033)", esHabil("2033-06-20"), false);
check("21-jun-2034 es feriado (solsticio 21-jun-2034 02:44 UTC-4)", esHabil("2034-06-21"), false);
check("tabla de solsticios 2026-2035 coincide con USNO", 
  [2026,2027,2028,2029,2030,2031,2032,2033,2034,2035].map(diaSolsticio),
  [21,21,20,20,21,21,20,20,21,21]);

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
