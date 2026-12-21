## Oleada jurídica C1–C6 (issue #5)

Implementa los fixes de los hallazgos críticos **C1–C6** confirmados en el issue #5 y en `docs/informe-revision-codex-2026-12-21.md`.

Closes #5 (parcial: esta oleada cubre C1–C6; C7–C10 y hallazgos medios/menores quedan para oleadas posteriores).

## Cambios

- **C1** — Se elimina la tercera fila calculada de resolución SEREMI. Se reemplaza por nota informativa: los 40 d.h. corren desde el vencimiento de los plazos de informe DOM y alegaciones (art. 118 bis d-f) y dependen de hitos reales del expediente.
- **C2** — Se agrega en cada resultado la nota del plazo para interponer reclamo: 30 días corridos desde la publicación o notificación de la resolución (art. 118 bis a) y 190 LGUC), advirtiendo que el sistema no conoce la fecha de notificación.
- **C3** — El sello `SILENCIO` pasa a `SIN RESOLUCIÓN`. El texto explica que el silencio administrativo negativo requiere presentación expresa ante la DOM manifestando que la solicitud se entienda rechazada (art. 118 inc. 4° LGUC).
- **C4** — Si la fecha de ingreso es anterior al 24-06-2026 se muestra advertencia destacada sin bloquear el cálculo: aplican los plazos del régimen anterior; la calculadora solo cubre el régimen nuevo (DDU 555, 2.2).
- **C5** — La opción se renombra a `Recepción definitiva (usa el plazo del permiso asociado)` y aparece un campo condicional `Característica del proyecto asociado` con las mismas opciones de plazo (15/25/30/50 d.h.). El label de resultado queda como `Recepción definitiva`.
- **C6** — Si el ingreso cae en día inhábil (sábado, domingo o feriado), se muestra aviso y los plazos se calculan desde el primer día hábil siguiente (Ley 19.880 art. 25).
- **Footer** — Se añaden fuentes: LGUC arts. 118, 118 bis y 190; Ley 19.880 art. 25; DDU 555 (2.2 y 3.3.1).
- **CI** — Nuevo check de contenido C1–C6 en `.github/workflows/ci.yml`.

## Fuera de alcance

- No se modificó el motor de feriados ni los plazos 25/15/50/30.
- No se modificó `tests/fechas.test.js` (el motor no cambió; sigue en 27/27).
- C7–C10 (feriados territoriales, Ley 20.215, traslado 31-oct, solsticio 2028) y hallazgos medios/menores quedan pendientes.

## Verificación

- `node tests/fechas.test.js` → **27 passed, 0 failed**.
- Checks locales de CI (grep de contenido C1–C6) → **OK**.
- Verificación funcional en Chrome headless sobre `index.html`:
  - Permiso general 25 d.h., ingreso 01-07-2026 → admisibilidad 08-07-2026; pronunciamiento 06-08-2026; sin fila calculada SEREMI; notas C1/C2 presentes; sello `SIN RESOLUCIÓN`.
  - Recepción definitiva + obra menor (15 d.h.), ingreso 01-07-2026 → pronunciamiento 23-07-2026 (antes devolvía 06-08-2026).
  - Ingreso 23-06-2026 → advertencia C4 de pre-vigencia.
  - Ingreso sábado 01-08-2026 → aviso C6; cómputo desde lunes 03-08-2026; admisibilidad 10-08-2026 (antes 07-08-2026).

Verificación textual completa: [verificacion_oleada_juridica.txt](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/verificacion_oleada_juridica.txt)

## Evidencia visual

Mismo expediente: **Permiso de construcción general, ingreso miércoles 01-07-2026**.

| Antes (`main`) | Después (rama) |
|---|---|
| ![Antes](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/antes_expediente_2026-07-01.png) | ![Después](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/despues_expediente_2026-07-01.png) |

Casos específicos:

- **C4 — ingreso pre-vigencia (23-06-2026):** ![C4](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/despues_C4_pre_vigencia.png)
- **C5 — recepción definitiva de obra menor (15 d.h.):** ![C5](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/despues_C5_recepcion_obra_menor.png)
- **C6 — ingreso sábado 01-08-2026:** ![C6](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-juridica-c1-c6/.evidencias/despues_C6_ingreso_inhabil.png)
