# Segunda pasada Gemini — verificación del PR de Cierre y Simplificación

**Fecha:** 21-dic-2026 · **Revisor:** Antigravity CLI (`agy`), effort high, full access (el mismo auditor del informe inicial)
**Estado auditado:** commit `8affe3c` (main con el PR #12 de Cierre y Simplificación)
**Sesión:** `proc_c84330159155` (PID 60552, Mac del usuario)

---

## Verificación de las 5 condiciones del informe inicial

| Condición | Veredicto | Evidencia |
|---|---|---|
| 1a) N20 (form + click) | ✅ RESUELTO | form submit + `()=>calcular(false)`; el MouseEvent ya no corrompe `esEjemplo` |
| 1b) G1 (régimen anterior) | ✅ RESUELTO | fecha 2025 → aviso de régimen anterior, no error de rango |
| 1c) G8 (fechas inválidas) | ✅ RESUELTO | fecha vacía → error inline sin alert(); imposible → "no existe en el calendario" |
| 1d) G7 (proyección futura) | ✅ RESUELTO | res-head "PROYECCIÓN para un ingreso el [fecha]" + WhatsApp con "[PROYECCIÓN con fecha futura]" |
| 1e) G9 (característica en cabecera) | ✅ RESUELTO | `etiquetaTramite()` muestra "Recepción definitiva (Obra menor)" en res-head y WhatsApp |
| 2) G2 (UX móvil) | ✅ RESUELTO | 2 fechas primero, notas en `<details>`, 0 cajas fuera, sin duplicados (L150/revisorHint) |
| 3) G10 (CI) | ✅ RESUELTO | ci.yml 24 líneas, sin grep muralla ni corrida doble, listeners reales en flujo.test.js |
| 4a) N15 | ⚠️ INCOMPLETO | eliminado de #avisoEspeciales, pero persiste "art. 5° transitorio" en footer (L184) |
| 4b) N21 | ✅ RESUELTO | día 1 = día hábil siguiente (Ley 19.880 art. 25 inc. 2 + CC art. 48) |
| 4c) N11 | ✅ RESUELTO | ingreso inhábil dice "desde el día siguiente a ese día hábil" |
| 4d) G6 | ⚠️ INCOMPLETO (menor) | prórroga art. 190 inc. 2 sigue sin acotarse a vencimientos en días corridos |
| 4e) G3 | ✅ RESUELTO | recepción definitiva cita art. 144 LGUC, sin "permiso" ni AVISO_REVISOR |
| 4f) G4 | ✅ RESUELTO | rango unificado 2026–2035 en footer, errorFechaRango y aviso fueraRango |
| 4g) G5 | ✅ RESUELTO | eliminadas cifras erróneas del régimen anterior (ver H1) |
| 5) Prueba humana | ⏸️ PENDIENTE | falta prueba real de 10 min en celular desde WhatsApp |

## Regresiones

**NINGUNA**: motor de feriados idéntico byte a byte a `03f4cd2`; C1-C6 intactos; el `<details>` es accesible al abrir.

## Hallazgos nuevos (post-cierre)

- **H1 MEDIO**: la tabla comparativa de 1 fila (40 vs 40 d.h.) + la frase interna "no se verificaron en esta revisión" queda visible al usuario (L168-179).
- **H2 MENOR**: el summary del `<details>` pega el triángulo ▸ al borde izquierdo de la tarjeta en móvil 375px (list-style-position:outside, margin-left:2px).
- **H3 MENOR**: footer omite art. 144 LGUC; flujo.test.js aún no aserta fechas renderizadas en `.fecha`; `PARAMS.*.rec` sigue muerto.

## Veredicto final: **APTO CON RESERVAS** para captación vía WhatsApp

Reservas antes de difundir:
1. Borrar la cita "art. 5° transitorio" en footer L184 (residuo de N15).
2. Quitar la frase interna / tabla de 1 fila (H1).
3. Completar la prueba de 10 min en teléfono real desde WhatsApp.

**No abrir otra pasada de auditoría IA.**
