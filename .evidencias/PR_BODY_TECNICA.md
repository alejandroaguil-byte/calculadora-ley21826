## Oleada técnica/producto (M1, M5–M9, m1–m4)

Implementa los hallazgos técnicos **CONFIRMADOS** de la auditoría (`auditoria-hallazgos.md`), sin tocar el motor de feriados ni de plazos. Los tests del motor de fechas no cambian y siguen pasando (53/53).

| ID | Hallazgo | Implementación |
|---|---|---|
| M1 + M6 | Resultados obsoletos y CTA desincronizado al editar | Nuevo `invalidarAlEditar()` conectado a `input` y `change` en `#tipo`, `#ingreso`, `#region` y `#recTipo`. Oculta `#resultado` (`display:none`), limpia el error inline, resetea la bandera de ejemplo y llama a `refrescarCTA()`. El resultado solo reaparece al recalcular. |
| M5 | `usarEjemplo()` usaba `toISOString()` UTC | Nueva `fechaHoySantiago()` con `Intl.DateTimeFormat("en-CA", {timeZone:"America/Santiago", year, month, day})` y `formatToParts`; `usarEjemplo()` la usa para obtener el `YYYY-MM-DD` civil chileno. |
| M7 | El ejemplo se enviaba como expediente real | Bandera `esEjemplo` en variable global; al usar el ejemplo el mensaje prellenado dice `mi expediente de EJEMPLO (ingresado [fecha])`. Cualquier edición del formulario resetea la bandera. |
| M8 | CTA no explicaba que es lista de espera de un sistema en construcción | Botón principal: **«Unirme a la lista de espera de alertas →»**. El mensaje prellenado incluye: «Quiero unirme a la lista de espera del sistema de alertas de plazos (todavía en construcción) para mi expediente (...)». El párrafo y el hint aclaran que el sistema «aún no está operativo» / «en construcción». |
| M9 | Sin región `aria-live` ni foco en resultados | `#resultado` ahora tiene `role="region" aria-live="polite" aria-label="Resultados del cálculo"`. Al calcular: `setAttribute("tabindex","-1")`, `focus({preventScroll:true})` (el scroll va aparte) y estilo visible `#resultado:focus`. |
| m1 | Enlace alternativo idéntico al principal | `#ctaDirecto` usa href base `https://wa.me/56975016114` sin mensaje prellenado y texto **«Abrir WhatsApp directo (sin mensaje prellenado)»**; `refrescarCTA()` mantiene el principal con `?text=` y el alternativo en la base. `ctaBtn.href !== ctaDirecto.href`. |
| m2 | Label de Recepción definitiva filtraba texto interno | Option y `PARAMS.rec.label` quedan como **«Recepción definitiva»**; la explicación del art. 118 pasa al atributo `PARAMS.rec.desc` y se muestra en el hint `#tipoHint` bajo el selector cuando se elige `rec`. El texto interno no aparece en el resultado ni en el mensaje de WhatsApp. |
| m3 | Fechas fuera de rango o años > 9999 | `calcular()` valida con regex `^\d{4}-\d{2}-\d{2}$` y año entre 2026 y 2035. Si falla, muestra el error inline `#errorFecha` (`role="alert" aria-live="assertive"`): **«Fecha fuera del rango verificado por esta calculadora (2026–2035)»**, oculta el resultado y no calcula. Cubre `10000-01-01` y `9999-12-30` sin excepción. |
| m4 | `scrollIntoView` ignoraba `prefers-reduced-motion` | Se consulta `window.matchMedia("(prefers-reduced-motion: reduce)").matches` y se usa `behavior: reduceMotion ? "auto" : "smooth"`. |

### Archivos modificados

- `index.html` — todo lo anterior (HTML, CSS y JS de UI). Motor de feriados/plazos intacto.
- `.github/workflows/ci.yml` — nuevo paso «Verificar oleada técnica/producto (M1-M9, m1-m4)». Los checks previos (CTA, C1–C6, C7–C10) siguen intactos y válidos.
- `.evidencias/PR_BODY_TECNICA.md`, `.evidencias/verificacion_oleada_tecnica.txt` — este cuerpo y la evidencia.
- `tests/fechas.test.js` — **sin cambios** (53 casos, todos pasan).

### Verificación

- `node tests/fechas.test.js` → **53 passed, 0 failed**.
- Simulación local de todos los pasos de `.github/workflows/ci.yml` → **4/4 OK** (contenido crítico, C1–C6, C7–C10, oleada técnica).
- Chromium headless sobre `index.html`:
  - **M1/M6**: calcular `25` / `2026-07-01`; editar `#tipo` a `50` → `#resultado` pasa a `display:none` y el CTA cambia a `Carga ≥ 1.000 personas, ingresado 2026-07-01`; editar fecha a `2026-08-15` → CTA refleja la fecha nueva; recalcular muestra el resultado nuevo. Editar `#region` también invalida.
  - **M5**: `usarEjemplo()` deja `#ingreso = 2026-12-21` (fecha civil de Santiago del día). Con fechas fijas: `2026-12-22T00:30Z → 2026-12-21` y `2026-07-15T01:30Z → 2026-07-14`.
  - **M7**: ejemplo activo → mensaje `... para mi expediente de EJEMPLO (ingresado 2026-12-21).`; editar la fecha → mensaje real sin marca de ejemplo.
  - **M8**: botón y mensaje con la frase de lista de espera/sistema en construcción; hint «(sistema en construcción)».
  - **M9**: `#resultado` con `role=region`, `aria-live=polite`, `tabindex=-1`; tras calcular `document.activeElement.id === "resultado"`.
  - **m1**: `ctaDirecto.href === "https://wa.me/56975016114"`, distinto de `ctaBtn.href` (con `?text=`).
  - **m2**: `rec` muestra hint con la explicación del art. 118; con `recTipo=15` el resultado y el CTA dicen `Recepción definitiva` y no contienen «aquí general» ni «si tu proyecto califica».
  - **m3**: `2025-12-31`, `2036-01-01`, `9999-12-30` y `10000-01-01` muestran el error inline exacto y no calculan; `2026-07-01` y `2035-12-30` calculan y limpian el error.
  - **m4**: stubeando `matchMedia`, con reduce=true `scrollIntoView` recibe `behavior:"auto"`; con reduce=false recibe `"smooth"`.

Log completo en `.evidencias/verificacion_oleada_tecnica.txt`.

### Capturas sugeridas para el PR (agente padre)

1. **M1/M6 — invalidación**: calcular `Permiso de construcción — general` / `2026-07-01`; luego cambiar tipo a `Carga ≥ 1.000 personas` y fecha a `2026-08-15` **sin recalcular** → el bloque de resultados ya no está visible.
2. **M1/M6 — CTA resincronizado**: con el formulario en `50` / `2026-08-15`, pulsar Calcular → CTA con `Carga ≥ 1.000 personas, ingresado 2026-08-15` (verificar href/estado).
3. **M5/M7 — ejemplo**: clic en «cargar expediente de ejemplo (ingresado hoy)» → fecha `2026-12-21`, resultado visible y CTA con `mi expediente de EJEMPLO (ingresado 2026-12-21)`.
4. **M8/m1 — CTA**: resultado visible mostrando el botón «Unirme a la lista de espera de alertas →», el hint «(sistema en construcción)» y el enlace alternativo «Abrir WhatsApp directo (sin mensaje prellenado)».
5. **M9 — foco/aria**: resultado recién calculado con foco visible (`outline`) y, si se inspecciona, `role="region" aria-live="polite"` en `#resultado`.
6. **m2 — Recepción definitiva**: selector en «Recepción definitiva» mostrando el hint del art. 118 y el sub-select «Característica del proyecto asociado»; resultado con encabezado «Recepción definitiva» (sin texto interno).
7. **m3 — error de rango**: fecha `2040-01-01` + Calcular → error inline «Fecha fuera del rango verificado por esta calculadora (2026–2035)» y sin resultados.
8. **m4 — reduced motion**: con `prefers-reduced-motion: reduce` emulado, calcular y confirmar visualmente salto directo (sin animación); evidencia DOM del `behavior:"auto"` en el log.
