# PR de cierre y simplificación v1 — condiciones del auditor Gemini (G1–G11)

Rama **`release/v1-captacion`** (creada desde `fix/oleada-6-confianza`, ver nota de base). Implementa las 5 condiciones de la sección D del informe (N20+form, G1, G8, G7+G9, manchas jurídicas N15/N21/N11/G6/G3/G4/G5, G2 UX móvil y G10 CI/tests) **sin tocar el motor de feriados ni `sumaHabiles`**.

> **Nota de base:** en este workspace `main` apunta a `89d8729` (PR #7, oleada feriados) y no contiene las oleadas 3–6; la rama se creó desde `fix/oleada-6-confianza` (`aefa76a`), que es el estado que el informe audita y que ya contiene la oleada 4 (bloqueo de régimen anterior), `errorFecha`, `AVISO_REVISOR`, etc. Se siguió el mismo criterio que oleadas 4–6.
>
> **Nota de fuente:** `docs/informe-auditoria-gemini-2026-12-21.md` no existe en el repositorio (solo `docs/informe-revision-codex-2026-12-21.md`); el alcance se tomó del brief de la tarea, que enumera las condiciones.

## Tabla de cambios

| Condición | Qué cambió | Test que lo cubre |
|---|---|---|
| **N20/N22 + form** | Formulario envuelto en `<form novalidate id="formExpediente">` con `<button type="submit">` fuera de vista para submit implícito; `calcBtn` pasa a `type="button"` con `addEventListener('click', ()=>calcular(false))`; listener `submit` → `e.preventDefault(); calcular(false)`; `usarEjemplo()` → `calcular(true)`. Eliminado el listener `keydown` de Enter en `#ingreso`. El `MouseEvent` truthy ya no corrompe `esEjemplo`. | `flujo.test.js` — «N20: click en calcBtn», «(b) submit del form…», «sin listener keydown» |
| **G1** | En `calcular()`, el bloque de régimen anterior (`ingreso < "2026-06-24"`) se evalúa **antes** de `errorFechaRango`: `2025-12-15` muestra el aviso inline del régimen anterior y nunca el error de rango/calendario. Primer mensaje conserva `ultimoCalculo.rechazo` para el CTA. | «(c/G1) 2025-12-15 muestra bloque de régimen anterior», «NO muestra error de rango/calendario» |
| **G8** | Eliminado `alert()` de fecha vacía → error inline `#errorFecha` «Ingresa la fecha de ingreso del expediente». Nueva `fechaExisteEnCalendario()` (reconstruye `Date` con componentes y compara año/mes/día): `2026-09-31` y `2026-13-40` → «Esa fecha no existe en el calendario», sin crash. | «(d/G8) fecha vacía…», «sin alert(», «(e/G8) 2026-09-31…», «2026-13-40…» |
| **G7** | Fecha futura: `res-head` dice «PROYECCIÓN para un ingreso el [fecha]» y el mensaje de WhatsApp agrega `[PROYECCIÓN con fecha futura]` (dentro de los datos, también en el CTA refrescado). | «(f/G7) res-head dice…», «WhatsApp agrega [PROYECCIÓN con fecha futura]» |
| **G9** | Nueva `etiquetaTramite(tipoSel, tipoBase)` usada por `res-head` y `ctaURL()`: recepción definitiva ahora dice «Recepción definitiva (Obra menor)» en ambos (antes el encabezado decía solo «Recepción definitiva»). | «(g/G9) res-head…», «el mensaje de WhatsApp usa la misma etiqueta» |
| **N15 (N2)** | Advertencia de procedimientos especiales queda solo con excepciones verificadas: Leyes 20.898/20.234, art. 119 bis, art. 5.1.4 N°4 OGUC, art. 116 bis D, art. 172 IMIV + línea «Otros procedimientos especiales no están cubiertos: consulta su plazo con la DOM o un profesional». Eliminada la mención al art. 5° transitorio (DFL 458) y a antenas/anteproyectos. | «N2: advertencia cita…», «N15: advertencia N2 ya NO menciona el art. 5° transitorio…» |
| **N21/N11/G6** | Cómputo: «día 1 = día hábil siguiente al ingreso» con fundamento **Ley 19.880 art. 25 inc. 2 y art. 48 Código Civil**. Prórroga del art. 190 inc. 2 solo se menciona para vencimientos. Eliminada la frase «el cómputo se inicia desde ese día»; aviso de inhábil ahora dice «El plazo se cuenta desde el día siguiente a ese día hábil (…)»; res-head «plazo contado desde el día siguiente a …». Footer alineado. | «G6/N21: cómputo fundado…», «ya no existe la frase errónea…», «aviso de ingreso inhábil dice…» |
| **G3** | Recepción definitiva: la etapa de pronunciamiento habla de «la recepción definitiva (N días hábiles — art. 144 LGUC)», sin la palabra «permiso»; `desc` del select fundada en art. 144 LGUC; el `AVISO_REVISOR` **no** se muestra en recepción (tampoco vía característica con revisor). | «(G3) recepción no habla de permiso», «funda el plazo en art. 144 LGUC», «recepción con característica de revisor NO muestra AVISO_REVISOR» |
| **G4** | Footer y aviso M4 usan el mismo rango: «Calendario de feriados verificado 2026–2035» / «fuera del calendario de feriados verificado 2026–2035». Desaparece «feriados publicados de 2026 y 2027». | «G4: footer dice…», «aviso M4 usa el mismo rango», «el footer ya no dice 2026 y 2027» |
| **G5** | Tabla comparativa reducida a la única fila verificada contra fuente (Resolución SEREMI: 40 d.h. art. 118 bis letra f anterior, Ley 21.718). Se quitaron las filas de admisibilidad, permisos 30/60 d.c., «la mitad», obras menores y fusión por no estar verificadas; nota explícita bajo la tabla. | «G5: tabla comparativa sin las filas no verificadas» |
| **G2 (UX móvil)** | Jerarquía del resultado: (a) `res-head` con expediente y fecha; (b) las 2 fechas como bloques `.etapa` con `.fecha` en 16 px; (c) todas las notas y advertencias (M2, futura, revisor, inhábil, territorial, M4, SEREMI, C2, N5, N11) dentro de un único `<details class="notas"><summary>Notas y advertencias legales (n)</summary>`, con `n` dinámico. Eliminada la duplicación del `AVISO_REVISOR` (se quitó el hint `#revisorHint`; aparece una vez en el resultado) y recortada la copia del CTA (`#ctaExplicacion` conserva la declaración N8 de datos enviados). | «(h/G2) <details>», «summary con contador dinámico», «contador n coincide…», «(i/G2) cajas visibles fuera de <details> ≤ 2» (caso base y caso rico), «las 2 fechas en .etapa» |
| **G10 CI** | `.github/workflows/ci.yml` reescrito: `node tests/fechas.test.js` + `node tests/flujo.test.js` (una sola corrida, sin duplicado) y check mínimo del build (`id="ctaBtn"` presente, sin `Ley 21.243`). **Eliminados todos los `grep -Fq` de prosa.** | CI local: ambos comandos en verde |
| **G10 tests** | `tests/flujo.test.js` pasa de 40 a **82 aserciones** (10 nuevas conductuales: click N20, submit del form, G1 2025-12-15, fecha vacía inline sin `alert()`, 2026-09-31 / 2026-13-40, futura → PROYECCIÓN, recepción obra menor, `<details>` con notas, ≤2 cajas fuera de `<details>`, N22 fecha relativa hoy+3 años). | `node tests/flujo.test.js` → 82/82 |

## Recuento de cajas de alerta (medido en Chrome real, 375 px)

| Caso | Antes | Después |
|---|---|---|
| Permiso general 2026-07-01 (base) | **6 cajas visibles** (0 colapsadas) · tarjeta 1654 px · 2226 car. visibles | **0 visibles fuera de `<details>`** · 6 dentro (n=6) · tarjeta 670 px · 947 car. visibles (−57 %) |
| Permiso con revisor, Chillán, ingreso inhábil 2026-08-01 (rico) | **9 cajas visibles** · tarjeta 1288 px · 2892 car. | **0 visibles fuera de `<details>`** · 9 dentro (n=9) · tarjeta 499 px · 1071 car. |

Texto visible de la página completa (resultado calculado): 7804 → 6008 caracteres (−23 %); el bloque de resultado baja a menos de la mitad (42,5 % del anterior). No se recortó el footer de fuentes para mantener la trazabilidad normativa.

## Verificación local

- `node tests/fechas.test.js` → **53 passed, 0 failed** (motor de feriados intacto).
- `node tests/flujo.test.js` → **82 passed, 0 failed**.
- Chrome headless (375×812 y 1280×950, `file://`):
  - N20: ejemplo → click en `calcBtn` quita «Resultado de EJEMPLO» (`esEjemplo=false`).
  - Enter real en `#ingreso` dispara submit del form (calcula y mueve foco a `#resultado`); `requestSubmit()` también.
  - G1: `2025-12-15` → bloque de régimen anterior, `#errorFecha` vacío.
  - G8: fecha vacía → «Ingresa la fecha de ingreso del expediente» visible inline, sin diálogo nativo. `fechaExisteEnCalendario('2026-09-31'|'2026-13-40')` → `false` (el `<input type="date">` de Chrome sanea esos valores a `""`, por lo que en UI real cae en el mensaje de fecha vacía; el mensaje de calendario se cubre en el test con mock).
  - G7: `2029-12-21` → res-head «PROYECCIÓN para un ingreso el viernes 21 de diciembre de 2029»; CTA con `[PROYECCIÓN con fecha futura]`.
  - G9: recepción + obra menor → res-head y CTA «Recepción definitiva (Obra menor)»; sin «permiso» en la etapa; sin `AVISO_REVISOR`.
  - G2: `<details>` cerrado por defecto, `summary` «Notas y advertencias legales (6)» / «(9)», 0 cajas fuera.

## Capturas que necesita el padre

1. **G2 — móvil 375 px, resultado base** (25 d.h., 2026-07-01): se ven encabezado + las 2 fechas + «Notas y advertencias legales (6)» cerrado, sin muralla de cajas. → `.evidencias/despues_cierre_movil_375.png`
2. **G2 — mismas notas abiertas**: `<details>` desplegado con aviso M2 y notas legales. → `.evidencias/despues_cierre_movil_375_notas_abiertas.png`
3. **G2 — escritorio 1280 px**: misma jerarquía en desktop. → `.evidencias/despues_cierre_escritorio.png`
4. **G1 — `2025-12-15`**: bloque de régimen anterior (sin error de rango).
5. **G8 — fecha vacía**: mensaje inline «Ingresa la fecha de ingreso del expediente» (sin `alert`).
6. **G7 — fecha futura** (p. ej. hoy + 3 años): res-head «PROYECCIÓN para un ingreso el …» y, opcional, `href` del CTA con `[PROYECCIÓN con fecha futura]`.
7. **G9/G3 — recepción definitiva + Obra menor**: res-head «Recepción definitiva (Obra menor)», etapa con art. 144 LGUC y `summary` con n.
8. **G5 — tabla de referencia**: única fila SEREMI + nota de filas omitidas.
9. **N15 — advertencia de procedimientos especiales** (formulario) sin art. 5° transitorio y con línea «Otros procedimientos especiales no están cubiertos…».
10. **N15/G4 — footer**: «Calendario de feriados verificado 2026–2035», URLs BCN y sin «Ley 21.243».
