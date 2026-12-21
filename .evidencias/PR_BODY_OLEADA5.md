# Oleada 5 — Transparencia / producto (M7 completa, M8 completa, N7, N8, N9, N11, N12, N13, N14)

Implementa los hallazgos de transparencia y producto que el auditor marca como condición para captar clientes reales. **No se tocó el motor de feriados ni las notas jurídicas de la oleada 4**; los tests del motor siguen en 53/53.

> **Base de la rama:** `fix/oleada-5-transparencia` se creó desde el estado local que contiene las oleadas 1–4 (`a18dedb`, sobre `fix/oleada-4-juridica-bloqueos` → `fix/oleada-tecnica` → `main`). En este workspace el ref `main` apunta a `89d8729` y no contiene las oleadas 3–4; el objeto `53ef8b3` no existe. No se hizo push ni merge.

## Tabla de cambios

| ID | Cambio implementado | Verificación |
|---|---|---|
| **M7 (completa)** | `esEjemplo` se desmarca (`esEjemplo=false`) ante cualquier `input`/`change` de **todos** los campos: `#tipo`, `#ingreso`, `#region` y `#recTipo`. `invalidarAlEditar()` además oculta `#resultado`, anula `ultimoCalculo` y limpia todos los `.error-fecha`; el CTA solo se arma con el último cálculo válido. Editar región o característica de recepción ya **no** convierte el ejemplo en expediente real sin recalcular. La marca de ejemplo aparece también en el `res-head` («Resultado de EJEMPLO») y en el mensaje de WhatsApp (`EJEMPLO — datos de demostración, no es un expediente real`). | Chromium: ejemplo → `esEjemplo=true`, resultado visible, mensaje con EJEMPLO; cambiar `#region` o `#recTipo` → `esEjemplo=false`, `display:none`, `ultimoCalculo=null`; recalcular → resultado real sin EJEMPLO. |
| **M8 (completa)** | Nuevo párrafo visible `#ctaExplicacion` dentro de `#ctaBox` (no un hint): «Al hacer click se abrirá WhatsApp con un mensaje prellenado hacia el número del desarrollador (+56 9 7501 6114). Una persona responderá manualmente — no hay automatización todavía. Tus datos (tipo de trámite y fecha) viajan en el mensaje.» Se mantiene el enlace directo `#ctaDirecto` sin mensaje prellenado. | Chromium: párrafo `display:block`, visible, texto exacto; `#ctaDirecto` = `https://wa.me/56975016114`. |
| **N7** | El `res-head` incluye explícitamente: «Resultado (simulación basada en las fechas que ingresaste — no refleja el estado real del expediente ante la DOM) · Expediente: …». Si es ejemplo: «Resultado de EJEMPLO (…)». | Chromium: texto exacto en el encabezado de resultados; también visible en captura móvil. |
| **N8** | Resuelto junto con **M8**: la explicación visible del CTA aclara que no hay automatización y que una persona responde manualmente; el mensaje neutral menciona que se trata de la lista de espera del sistema de alertas. | Misma verificación de M8/N14. |
| **N9** | Media query `@media(max-width:640px)` al final del CSS con paddings reducidos (`.wrap`, `header.hero`, `.card`, `.card-tabla`, `.whatsapp`), `.grid2` a 1 columna, `.etapa` apilada en columna y `.etapa .fecha{min-width:0}`. Tabla de referencia envuelta en `<div class="tabla-wrap">` con `overflow-x:auto` y `-webkit-overflow-scrolling:touch`; la tabla mantiene `min-width:560px` con scroll interno. | Chromium 375×812 y 320×700: `document.scrollWidth == innerWidth` (sin overflow de página); `.tabla-wrap` 325/560 con `overflowX=auto`; `.etapa` en columna; `.fecha min-width=0px`; botones y CTA sin desborde. |
| **N11** | Aviso de ingreso inhábil reescrito de forma genérica: «Tu ingreso fue en día inhábil: si la presentación fue electrónica, se entiende realizada el primer día hábil siguiente (Ley 19.880 art. 25) — el cómputo se inicia desde ese día (…fecha calculada…).» Se elimina «lunes/feriado siguiente». | Chromium: sábado 2026-08-01 → aviso con lunes 03-08-2026; sábado 2027-06-19 (lunes 21 feriado) → aviso con **martes 22-06-2027**, sin asumir lunes. |
| **N12** | `--line` sube de `#e4e8ee` a `#d5dbe4` (separadores) y se añade `--line-strong:#8693a6` aplicado a los bordes de `.card` e `inputs`/`selects`. `#8693a6` mide **3.12:1** contra `#fff` y **3.01:1** contra `#fafbfc` (mínimo 3:1 exigido); `#d5dbe4` solo llega a 1.39:1, por eso los bordes de componentes usan el tono fuerte. | Chromium: `borderTopColor` de `#resCard`, `#ingreso` y `#tipo` = `rgb(134,147,166)`; contraste calculado ≥3:1. |
| **N13** | Validación de fechas centralizada en `errorFechaRango()` (mismo mensaje inline «Fecha fuera del rango verificado por esta calculadora (2026–2035)») y aplicada a `#ingreso` y a todo `input[type="date"]` del formulario mediante `querySelectorAll`. Se añaden `min="2026-01-01"` y `max="2035-12-31"` al input de ingreso. Cualquier edición en `#recTipo`, `#region`, etc. limpia los errores inline. | Chromium: 2036-01-02 → `#resultado display:none` y error inline visible; editar limpia el error; 2026-06-23 mantiene el bloqueo C4. Solo existe un `input[type=date]` en el formulario, y el mecanismo queda listo para cualquier fecha adicional. |
| **N14** | Mensaje de WhatsApp reescrito en tono neutro: «Estoy probando la calculadora de plazos Ley 21.826 y quiero unirme a la lista de espera del sistema de alertas. Datos del caso que calculé: (tipo de trámite: …; fecha de ingreso: …[; territorio: …][ · EJEMPLO — datos de demostración, no es un expediente real]).» Ya no dice «Vi la calculadora…» ni presupone «mi expediente». El texto visible del CTA también deja de afirmar «Este expediente lleva…». | Chromium: mensaje decodificado para caso real y ejemplo; ausencia de las cadenas antiguas. |

## Otros cambios

- `.github/workflows/ci.yml`: actualizado el check de M7 al mensaje neutral/marca de ejemplo y añadido el paso **«Verificar oleada 5 transparencia/producto (M7, M8, N7, N9, N11-N14)»** con 17 comprobaciones de strings/CSS. Todos los pasos anteriores siguen vigentes (7/7 OK).
- `.evidencias/verificacion_oleada_5.txt`: log de verificación local.
- `tests/fechas.test.js`: sin cambios (53/53).

## Verificación local

- `node tests/fechas.test.js` → **53 passed, 0 failed**.
- Simulación de los 7 pasos `run:` de `.github/workflows/ci.yml` → **7/7 OK**.
- Chromium headless sobre `index.html` (`file://`) con los escenarios M7/M8/N7/N9/N11/N12/N13/N14 y regresiones (base 25/2026-07-01, recepción obra menor, Chillán, sábado inhábil, C4). Detalle completo en `.evidencias/verificacion_oleada_5.txt`.

## Capturas que necesita el padre

1. **N7 + M8 + N14 — resultado base y CTA**: `Permiso de construcción — general` + `2026-07-01` → encabezado con «Resultado (simulación basada en las fechas que ingresaste — no refleja el estado real del expediente ante la DOM)» y bloque CTA con el párrafo visible de respuesta manual y el botón de lista de espera.
2. **M7 — ejemplo y edición de región**: clic en «cargar expediente de ejemplo» → «Resultado de EJEMPLO» y mensaje con marca EJEMPLO; luego cambiar `Región o comuna` a Chillán → resultado oculto (sin convertir a expediente real). Opcional: captura del `href`/mensaje decodificado.
3. **M7 — ejemplo y recepción definitiva**: `Recepción definitiva` + característica (p. ej. Obra menor) + ejemplo → «Resultado de EJEMPLO»; cambiar característica → resultado oculto.
4. **N9 — móvil 375px**: vista móvil de la página completa o de la sección «Referencia: plazos nuevo régimen vs. régimen anterior» mostrando la tabla con scroll horizontal interno y sin desborde de página; segunda captura del resultado con etapas apiladas y fechas a ancho completo.
5. **N11 — ingreso inhábil genérico**: `2026-08-01` (sábado) o `2027-06-19` (sábado previo a lunes feriado) → aviso «se entiende realizada el primer día hábil siguiente…» con fecha de cómputo (martes 22-06-2027 en el segundo caso), sin la palabra «lunes» asumida.
6. **N12 — contraste de bordes**: primer plano del formulario/tarjeta donde se vean los bordes `#8693a6` de `.card` e inputs (opcional anotación 3.12:1 / 3.01:1).
7. **N13 — validación consistente**: fecha `2036-01-02` → error inline «Fecha fuera del rango verificado por esta calculadora (2026–2035)» con resultado oculto.
8. **Regresión opcional**: `2026-06-23` → bloque C4 de pre-vigencia sin etapas; y `25` + `2026-07-01` → 08-07-2026 / 06-08-2026.

## Evidencia visual (9 escenarios, verificación JS + captura; log: verificacion_oleada_5_visual.txt)

**M7 completa:** cambiar región después del ejemplo invalida la bandera — CTA ya no dice EJEMPLO; al recalcular el res-head queda limpio.
![M7 region](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_M7_region_ejemplo.png)

**M8 completa:** párrafo de explicación en el CTA: mensaje prellenado a +56 9 7501 6114, respuesta humana, sin automatización.
![M8 explicación](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_M8_explicacion.png)

**N7:** res-head marca "simulación basada en las fechas que ingresaste".
![N7 simulación](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N7_simulacion.png)

**N9 móvil:** a 375px scrollWidth=375 (sin overflow horizontal); tabla con wrapper overflow-x:auto (325/560px).
![N9 móvil](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N9_movil.png)
![N9 tabla](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N9_tabla_scroll.png)

**N11:** aviso de inhábil genérico — "primer día hábil siguiente" con la fecha real calculada (lunes 05-10-2026), sin asumir día.
![N11 inhábil](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N11_inhabil.png)

**N12:** bordes de card/inputs con --line-strong #8693a6 → contraste 3.12:1 (≥3:1); --line #d5dbe4 queda solo para separadores (1.39:1).
![N12 contraste](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N12_contraste.png)

**N13:** validación única de rango en todos los inputs de fecha — 2040-01-01 rechazado con error inline.
![N13 validación](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N13_validacion.png)

**N14:** CTA neutro — decodificado: "Estoy probando la calculadora de plazos Ley 21.826… Datos del caso que calculé: (…)". Sin presuponer expediente en curso.
![N14 CTA](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-5-transparencia/.evidencias/o5_N14_cta_neutro.png)

Salvedades registradas por el captador: N12 usa --line-strong para los bordes relevantes (--line queda en separadores); N11 menciona "lunes" solo como parte de la fecha calculada, no como suposición.
