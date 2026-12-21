# Oleada 4 — Bloqueos jurídicos (C2, C4, M2, M3, M4, M10, N1–N3)

Implementa los 7 hallazgos que el auditor marca como requisito mínimo para publicar (bloqueos jurídicos) sobre la base de la rama `fix/oleada-tecnica` (contenido equivalente al `main` esperado de 406 líneas). **No se tocó el motor de feriados ni `sumaHabiles`**; los tests del motor siguen en 53/53.

| ID | Cambio implementado | Referencia normativa |
|---|---|---|
| **C2 (completa)** | Nueva nota en el resultado: «Si tu expediente quedó en silencio administrativo negativo, tienes 30 días corridos desde esa presentación para reclamar ante la SEREMI (DDU 555, 3.3.1) — este sistema no conoce si ya hiciste la presentación». Se mantiene la nota del plazo de 30 días corridos desde notificación/publicación (art. 118 bis a) y 190 LGUC). | DDU 555, 3.3.1; LGUC art. 118 bis letra a) y art. 190 |
| **C4 (completa)** | Si el ingreso es anterior a `2026-06-24`, **no se calcula**: se muestra como bloque inline que reemplaza los resultados el aviso «Los plazos del régimen anterior NO son cubiertos por esta calculadora (DDU 555, 2.2): consulta tu expediente con tu DOM». Sin etapas, sin fechas, sin cómputo. | DDU 555, 2.2; Ley 21.826 (vigencia 24-06-2026) |
| **M2** | Nota destacada al inicio de todo resultado: «Este cálculo cubre SOLO la primera revisión sin observaciones: si tu expediente recibió un acta de observaciones, el plazo del pronunciamiento ya corrió y el itinerario es distinto (60 días corridos para subsanar — DDU 555, tabla 4)». | DDU 555, tabla 4 (60 días corridos para subsanar) |
| **M3** | Select refactorizado con dos `optgroup`: «Permiso de edificación» (general 25 / con revisor 15 / carga ≥ 1.000 50 / carga ≥ 1.000 + revisor 30) y «Obras menores y fusiones» (obra menor 15 / fusión 15). La recepción definitiva conserva su opción y sigue usando el sub-select existente de característica del proyecto. | Ley 21.826 art. 118 LGUC; estructura de plazos por tipo de permiso |
| **M10** | Fila de la tabla de referencia reemplazada por: «Resolución SEREMI (reclamación) \| 40 días corridos (LGUC art. 118 bis letra f anterior) \| 40 días hábiles (Ley 21.826, art. 118 bis letra f)». Se explicita que el régimen anterior ya contemplaba 40 días. | LGUC art. 118 bis letra f anterior; Ley 21.826 art. 118 bis letra f |
| **N1** | Texto del hito de pronunciamiento reformulado y condicionado: «Si hasta esta fecha NO hay resolución ni observaciones, puedes hacer valer el silencio negativo: requiere una presentación expresa ante la DOM manifestando que la solicitud se entienda rechazada (art. 118 inc. 4° LGUC). Si ya hubo resolución expresa o acta de observaciones, este mecanismo no aplica.» Nunca se sugiere el silencio ante un rechazo expreso. | LGUC art. 118 inc. 4°; DDU 555, 3.3.1 |
| **N2** | Advertencia bajo el select del formulario: «No cubre procedimientos especiales: concesiones (art. 2.2.8), calidades de edificación, IMIV, regularizaciones por art. 5° transitorio (Ley 21.243), entre otros — sus plazos son distintos (DDU 555)». | DDU 555 (procedimientos especiales, art. 2.2.8 y otros); Ley 21.243 art. 5° transitorio |
| **N3** | Hint bajo el select cuando la opción efectiva es 15 o 30 d.h. (permiso con revisor, carga + revisor, y recepción definitiva con característica 15/30): «El plazo reducido exige que el informe favorable del revisor independiente esté acompañado al ingreso del expediente; un informe posterior no reduce el plazo (DDU 555)». | DDU 555 (informe favorable acompañado al ingreso) |
| **M4 (mitigación)** | Si algún vencimiento calculado cae después de `2035-12-31`, aviso inline: «Este vencimiento cae más allá del rango 2026-2035 con calendario verificado: verifica los feriados del año». El motor mantiene su cálculo; solo se advierte la salida del rango verificado. | Calendario de feriados/solsticios verificado 2026-2035 (USNO; feriados publicados 2026-2027) |

### Otros cambios

- `index.html`: footer actualizado a «DDU 525 y DDU 555 (2.2, 3.3.1 y tabla 4)».
- `.github/workflows/ci.yml`: check de C3/N1 actualizado al texto condicionado y nuevo paso «Verificar oleada 4 jurídica (C2, C4, M2, M3, M4, M10, N1–N3)». Todos los checks anteriores siguen vigentes.
- `.evidencias/verificacion_oleada_4.txt`: log de verificación local.
- `tests/fechas.test.js`: sin cambios (53/53).

### Verificación local

- `node tests/fechas.test.js` → **53 passed, 0 failed**.
- Simulación de los 6 pasos `run:` de `.github/workflows/ci.yml` → **6/6 OK**.
- Chromium headless sobre `index.html` (`file://`):
  - **C4**: `25` / `2026-06-23` → `#resultado` visible solo con el bloque de aviso; `etapas=0`, sin encabezado de expediente, sin fechas. `2026-06-24` sí calcula (02-07 y 31-07-2026).
  - **M2/N1/C2**: `25` / `2026-07-01` → primera línea del resultado con la nota de primera revisión; texto condicionado del silencio («Si hasta esta fecha NO hay resolución ni observaciones… / Si ya hubo resolución expresa…»); avisos de 30 días desde notificación y de 30 días desde presentación del silencio negativo. Sin la redacción antigua «PUEDES hacer valer…».
  - **M3**: `optgroup` = `["Permiso de edificación", "Obras menores y fusiones"]`; 7 opciones (`25, 15, 50, 30, 15_om, 15_fu, rec`); `rec` + `recTipo=15_om` calcula recepción a 15 d.h. (23-07-2026).
  - **N2**: advertencia de procedimientos especiales visible en el formulario.
  - **N3**: hint visible con `15` y `30`; oculto con `25`; visible con `rec` + `recTipo=15/30`; oculto con `rec` + `recTipo=25`.
  - **M4**: `50` / `2035-12-31` → vencimientos 08-01-2036 y 11-03-2036 con aviso inline; `25` / `2035-01-02` → sin aviso; `2036-01-02` → error de rango como antes.
  - **Regresión**: permiso `25`/2026-07-01 (08-07 y 06-08); ingreso sábado 2026-08-01 (cómputo 03-08, admisibilidad 10-08); Chillán 13-08-2026 (admisibilidad 21-08); recepción obra menor (23-07).

### Capturas que necesita el padre

1. **C4 — bloqueo régimen anterior**: `Permiso de construcción — general` + fecha `2026-06-23` → resultado mostrando solo el bloque «Los plazos del régimen anterior NO son cubiertos…», sin fechas ni etapas.
2. **C4 — contraste límite**: misma opción + `2026-06-24` → cálculo normal (opcional, para evidenciar el borde).
3. **M2 + N1 + C2 — resultado completo**: `Permiso de construcción — general` + `2026-07-01` → captura del tope del resultado (nota M2), del bloque de pronunciamiento (texto N1 condicionado) y del pie de avisos (notas C2 de 30 días por notificación y por silencio negativo).
4. **M3 — select agrupado**: selector de tipo desplegado mostrando los dos `optgroup` («Permiso de edificación» y «Obras menores y fusiones») y la opción de recepción definitiva.
5. **N2 — advertencia del formulario**: formulario con la advertencia bajo el select sobre procedimientos especiales no cubiertos.
6. **N3 — hint de revisor independiente**: selector en `Permiso con informe favorable de revisor independiente (15 d.h.)` (o `Carga ≥ 1.000 + revisor`, 30 d.h.) mostrando el hint del informe acompañado al ingreso; opcional contraste con `Recepción definitiva` + característica con revisor.
7. **M4 — vencimiento fuera de rango**: `Proyecto con carga de ocupación ≥ 1.000 personas` + `2035-12-31` → resultado con fechas de 2036 y aviso inline «Este vencimiento cae más allá del rango 2026-2035…».
8. **M10 — tabla de referencia**: sección «Referencia: plazos nuevo régimen vs. régimen anterior» mostrando la fila «Resolución SEREMI (reclamación) | 40 días corridos (LGUC art. 118 bis letra f anterior) | 40 días hábiles (Ley 21.826, art. 118 bis letra f)».

## Evidencia visual (8 escenarios, verificación JS + captura; log: verificacion_oleada_4_visual.txt)

**C4 bloqueo real:** ingreso 15-03-2026 → sin etapas calculadas, solo el aviso del régimen anterior. Borde 24-06-2026 → calcula normal.
![C4 bloqueo](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_C4_bloqueo.png)
![C4 borde](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_C4_borde.png)

**M2 + C2 + N1 en el resultado:** nota de primera revisión sin observaciones, 30 días corridos desde la presentación del silencio, y el silencio condicionado a ausencia de resolución/observaciones.
![M2/C2/N1](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_M2_notas.png)

**M3 optgroups:** 'Permiso de edificación' / 'Obras menores y fusiones' (verificado por DOM).
![M3 optgroups](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_M3_optgroups.png)

**N3 hint revisor independiente** (15/30 d.h. exigen informe acompañado al ingreso):
![N3 hint](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_N3_hint_revisor.png)

**N2 advertencia de procedimientos especiales:**
![N2 especiales](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_N2_especiales.png)

**M10 fila SEREMI:** 40 días corridos (régimen anterior, tachado) vs 40 días hábiles (Ley 21.826).
![M10 tabla](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_M10_tabla.png)

**M4 mitigación:** vencimiento 2036 dispara el aviso de rango (ingreso 15-12-2035; con 15-12-2026 el pronunciamiento vence en 2027 — chequeo registrado).
![M4 2036](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-4-juridica-bloqueos/.evidencias/o4_M4_2036.png)
