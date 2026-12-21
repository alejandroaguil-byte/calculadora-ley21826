# Oleada 6 — Confianza: condiciones del veredicto NO APTO (N15–N19, M3, M7 completa, N2–N8, N10–N11)

Implementa los 6 grupos de condiciones de la tercera pasada. **No se tocó el motor de feriados** (`tests/fechas.test.js` sigue en **53/53**). Se añadió `tests/flujo.test.js` (DOM simulado con `vm`, sin jsdom) en **40/40** y un paso funcional real en el CI. No se hizo push ni merge.

> **Base de la rama:** `fix/oleada-6-confianza` se creó desde el HEAD local `db024d4` (`fix/oleada-5-transparencia`, que contiene oleadas 1–5). En este workspace el ref `main` apunta a `89d8729` y no contiene las oleadas 3–5; se siguió el mismo criterio que la oleada 5 para no perder trabajo previo.

## Veredicto N15 (verificación primaria en BCN)

**La cita «Ley 21.243» era INCORRECTA y se eliminó del HTML.**

- **Qué es la Ley 21.243:** «MODIFICA LA LEY Nº 21.230, PARA EXTENDER Y AUMENTAR EL INGRESO FAMILIAR DE EMERGENCIA» (D.O. 23-06-2020). No tiene relación con regularización de edificaciones. Fuente: https://www.bcn.cl/leychile/navegar?idNorma=1146901
- **Ley real del art. 5° transitorio sobre regularización de construcciones sin permiso:** **LGUC, DFL N° 458 de 1975** (D.O. 13-04-1976), artículo 5° transitorio: «Las construcciones o sus ampliaciones que se hubieren ejecutado sin permiso y que, en su conjunto, no excedan de 60 m2., podrán regularizar su situación dentro del plazo de un año…». Fuente: https://www.bcn.cl/leychile/Navegar?idNorma=13560
- **Procedimientos simplificados de regularización vigentes:** Ley N° 20.898 (https://www.bcn.cl/leychile/Navegar?idNorma=1087285) y Ley N° 20.234 (https://www.bcn.cl/leychile/Navegar?idNorma=268116).
- El footer incluye ahora los enlaces BCN de la Ley 21.826 (idNorma 1225430), LGUC/DFL 458 (idNorma 13560), Ley 20.898 (idNorma 1087285) y Ley 20.234 (idNorma 268116).

## Tabla de cambios

| ID | Cambio implementado | Norma / URL BCN verificado |
|---|---|---|
| **N15** | Eliminada la cita falsa «Ley 21.243». N2 cita el art. 5° transitorio de la LGUC (DFL 458 de 1975) y las Leyes 20.898/20.234. Footer con URLs BCN. | Ley 21.243 = IFE, BCN https://www.bcn.cl/leychile/navegar?idNorma=1146901 · LGUC DFL 458 art. 5° transitorio, BCN https://www.bcn.cl/leychile/Navegar?idNorma=13560 |
| **N16** | Fila M10 de la tabla: régimen anterior SEREMI = `40 días hábiles (LGUC art. 118 bis letra f, régimen anterior)`, sin tachado; cabecera «Antes (régimen anterior)»; check CI actualizado y check de ausencia del texto erróneo. | Art. 118 bis letra f anterior (Ley 21.718: «cuarenta días hábiles»), BCN https://www.bcn.cl/leychile/navegar?idNorma=1208743 |
| **N19** | Separadas reclamación y resolución SEREMI: hero «Reclamación ante la SEREMI: 30 días corridos» + «Resolución de la SEREMI: 40 d.h.»; fila «Resolución de la SEREMI (reclamación)»; notas «resolución de la SEREMI» al resolver y «reclamación ante la SEREMI» al interponer; hint de reglas clave actualizado. | LGUC arts. 118 bis a) y f) (Ley 21.826), BCN https://www.bcn.cl/leychile/Navegar?idNorma=1225430 |
| **M3** | Select `#tipo` plano con 7 opciones de valores únicos y descriptivos (`permiso_general`, `permiso_revisor`, `permiso_carga_mayor`, `permiso_carga_mayor_revisor`, `obra_menor`, `fusion`, `recepcion_definitiva`), sin `optgroup`. Recepción definitiva usa el sub-select de característica. | Estructura de plazos art. 118 LGUC (Ley 21.826) |
| **N6** | Sub-select `#recTipo` sin la opción fusión (quedan 5 características). | Art. 118 LGUC / art. 144 LGUC (la fusión no tiene recepción definitiva) |
| **N2** | Advertencia reescrita con excepciones verificadas y fundamento: regularizaciones Leyes 20.898/20.234; art. 5° transitorio LGUC (DFL 458); declaraciones juradas (art. 119 bis LGUC); anteproyectos y torres de antenas (DDU 555 tabla 3); cambio de destino (art. 5.1.4 N°4 OGUC); zonas de catástrofe (art. 116 bis D LGUC); IMIV (art. 172 LGUC). Se quitaron «concesiones (art. 2.2.8)» (el art. 2.2.8 OGUC es accesibilidad de espacios públicos) y «calidades de edificación» (no verificable como plazo especial). | DDU 555 (18-11-2026), tablas 2 y 3 y sección 4: https://www.aoa.cl/wp-content/uploads/2026/11/DDU-555-18-de-noviembre-del-2026.pdf · LGUC art. 172 (Ley 21.826) |
| **N3** | Hint del revisor con el texto exacto solicitado (SOLO aplica si el informe está al ingreso; si fue posterior, plazo general). El resultado con 15/30 incluye la misma advertencia inline (`AVISO_REVISOR`), también vía recepción con característica de revisor. | Art. 118 incs. 1° y 2° LGUC (Ley 21.826) |
| **N4** | Sello «SIN RESOLUCIÓN» reemplazado por «FECHA LÍMITE DE PRONUNCIAMIENTO»; texto reformulado: «Si a esta fecha la DOM NO ha emitido permiso ni observaciones (verifica en tu expediente o con la DOM), puedes hacer valer el silencio administrativo negativo mediante presentación expresa…». | Art. 118 inc. 4° LGUC; DDU 555 3.3.1 |
| **N5** | Nota en el resultado: los plazos del art. 118 bis corren distinto según EMISIÓN vs NOTIFICACIÓN; la calculadora usa la fecha de ingreso como único hito. | Art. 118 bis a) y f) LGUC (Ley 21.826) |
| **N11** | Nota en el resultado: cómputo desde el día siguiente (art. 190 inc. 1) y «Si un vencimiento cae en día inhábil, se prorroga al primer día hábil siguiente (LGUC art. 190 inc. 2)». Footer actualizado. | LGUC art. 190 incs. 1 y 2, BCN https://www.bcn.cl/leychile/Navegar?idNorma=13560 |
| **M7 completa** | Editar cualquier campo (incluida región) SOLO oculta el resultado, limpia `ultimoCalculo` y resincroniza el CTA; **no** borra `esEjemplo`. La marca persiste hasta recálculo manual (`calcular()` sin argumentos limpia la bandera; `usarEjemplo()` llama `calcular(true)`). CTA conserva la marca EJEMPLO tras editar. | Funcional — cubierto en `tests/flujo.test.js` |
| **N7** | Si la fecha de ingreso es futura (posterior a hoy en America/Santiago): «⚠ Fecha de ingreso FUTURA: este cálculo es una PROYECCIÓN hipotética, no un expediente ingresado». | Funcional — `fechaHoySantiago()` |
| **N18** | Si el resultado no es admisible al cálculo (bloqueo de régimen anterior), el CTA usa «Datos del caso consultado:» en vez de «Datos del caso que calculé:». | Funcional — `ultimoCalculo.rechazo` |
| **N8** | `#ctaExplicacion` añade: «Se envían: el tipo de trámite, la fecha ingresada y la región si la elegiste. No se envía tu nombre ni ningún otro dato.» | Funcional / transparencia (Ley 19.628/Ley 21.719) |
| **N10** | Nuevo `tests/flujo.test.js` (node puro, `vm` + mini-mock de `document`/`window`): (a) ingreso 2026-03-15 → aviso de régimen anterior y sin etapas; (b) tipo 15/30 → advertencia del informe al ingreso; (c) fila SEREMI régimen anterior dice «hábiles» sin tachado; (d) footer sin «Ley 21.243» y con URLs BCN. CI añade paso «Tests funcionales de flujo (N10)» que ejecuta `tests/fechas.test.js` y `tests/flujo.test.js`. | N/A (CI funcional) |

## Otros cambios

- `.github/workflows/ci.yml`: checks de oleadas anteriores actualizados a los textos corregidos (N4, N19, M3, N2, N3, M10/N16, M8/N8, M7) y nuevo paso estático «Verificar oleada 6 confianza (N15–N19, M3, M7, N2–N8, N10–N11)». Simulación local: **9/9 pasos OK**.
- `.evidencias/verificacion_oleada_6.txt`: log de verificación local y fuentes BCN.

## Verificación local

- `node tests/fechas.test.js` → **53 passed, 0 failed** (motor de feriados intacto).
- `node tests/flujo.test.js` → **40 passed, 0 failed**.
- Simulación de los 9 pasos `run:` de `.github/workflows/ci.yml` → **9/9 OK**.

## Capturas que necesita el padre

1. **N4 + N19 — resultado base (25 d.h. + 2026-07-01)**: sello «FECHA LÍMITE DE PRONUNCIAMIENTO», texto del silencio con «verifica en tu expediente o con la DOM», notas «resolución de la SEREMI» / «reclamación ante la SEREMI» y notas N5/N11 visibles.
2. **N3 — permiso con revisor independiente (15 d.h. + 2026-07-01)**: hint bajo el select con el texto exacto y advertencia inline en la tarjeta de resultado; segunda captura con 30 d.h. si se quiere.
3. **M3 + N6 — selects**: desplegable `#tipo` con 7 opciones planas (sin optgroups) y desplegable `#recTipo` al elegir «Recepción definitiva» mostrando 5 características sin «Autorización de fusión».
4. **N16 — tabla de referencia**: fila «Resolución de la SEREMI (reclamación)» donde el régimen anterior dice «40 días hábiles (LGUC art. 118 bis letra f, régimen anterior)» sin tachado, junto al nuevo régimen hábil.
5. **N2 + N15 — advertencia de procedimientos especiales y footer**: texto con excepciones verificadas (Leyes 20.898/20.234, art. 5° transitorio LGUC/DFL 458, IMIV art. 172, etc.) y footer con URLs BCN; verificar ausencia de «Ley 21.243».
6. **M7 completa — ejemplo persistente**: clic en «cargar expediente de ejemplo» → «Resultado de EJEMPLO»; cambiar Región a Chillán → resultado oculto; volver a calcular manualmente → resultado ya sin «EJEMPLO».
7. **N7 — fecha futura**: por ejemplo 2030-01-15 → aviso «⚠ Fecha de ingreso FUTURA: este cálculo es una PROYECCIÓN hipotética, no un expediente ingresado».
8. **N8 — explicación del CTA**: párrafo visible con «Se envían: el tipo de trámite, la fecha ingresada y la región si la elegiste. No se envía tu nombre ni ningún otro dato.»
9. **N18 — CTA en caso no admisible**: fecha 2026-03-15 → bloqueo de régimen anterior y mensaje de WhatsApp con «Datos del caso consultado:» (sin «calculé»). Opcional: captura del `href` decodificado.
10. **Regresión opcional**: 25 d.h. + 2026-07-01 → admisibilidad 08-07-2026 / pronunciamiento 06-08-2026; y recepción definitiva + obra menor + 2026-07-01 → 15 d.h.
