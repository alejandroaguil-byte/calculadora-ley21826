## Oleada de feriados C7–C10 (issue #5)

Implementa los hallazgos críticos **C7–C10** del informe de revisión externa (`docs/informe-revision-codex-2026-12-21.md`), todos confirmados contra el texto de las normas.

Closes #5 (parcial: esta oleada cubre C7–C10; los hallazgos medios/menores quedan para oleadas posteriores).

## Tabla de cambios

| # | Hallazgo | Norma y texto | Implementación |
|---|---|---|---|
| C7 | Faltaban feriados territoriales | **Ley 20.768**, artículo único: «Declárase feriado el día 20 de agosto de cada año para las comunas de Chillán y Chillán Viejo». **Ley 20.663**, artículo único: «Declárase feriado el día 7 de junio de cada año para la Región de Arica y Parinacota». | Nuevo select opcional `#region` (default «Sin feriado territorial (predeterminado)») con las opciones Arica y Parinacota y Chillán/Chillán Viejo. `feriados(y, territorio)`, `esFeriado`, `esHabil`, `sumaHabiles` y `primerHabil` aceptan un parámetro opcional de territorio; las llamadas sin parámetro conservan la firma y el comportamiento global. |
| C8 | Faltaban feriados adicionales de septiembre | **Ley 20.215**, Código del Trabajo art. 35 ter: «En cada año calendario que los días 18 y 19 de septiembre sean días martes y miércoles, respectivamente, o miércoles y jueves, respectivamente, será feriado el día lunes 17 o el día viernes 20 de dicho mes, según el caso». | Se agregan ambas reglas en `feriados()` junto a la Ley 20.983 (17-sep si 18-sáb y 19-dom). |
| C9 | 31-oct tratado como fijo sin traslado | **Ley 20.299 art. 2**: «Trasládase el feriado señalado en el artículo anterior al día viernes de la misma semana en caso de corresponder el 31 de octubre a día miércoles, y trasládase al día viernes de la semana inmediatamente anterior en caso de corresponder dicha fecha a día martes». | Nueva función `feriadoLey20299(y)`: miércoles → viernes de la misma semana; martes → viernes de la semana anterior; otros días → 31-oct. Reemplaza el `d(y,10,31)` fijo. |
| C10 | Solsticio de invierno fijado al 21-jun | **Ley 21.357**, artículo único: «Declárase feriado legal el día del solsticio de invierno de cada año en el hemisferio sur, Día Nacional de los Pueblos Indígenas». | Tabla `SOLSTICIO_INVIERNO` 2026–2035 con fechas astronómicas verificadas en USNO (hora Chile UTC-4). `diaSolsticio(y)` la consulta; fuera del rango verificado usa 21-jun con comentario `TODO-verificar`. |
| Footer | — | — | Se añaden las leyes 20.768, 20.663, 20.215 art. 35 ter, 20.299 art. 2 y 21.357, y la fuente USNO (aa.usno.navy.mil/api/seasons). |
| Tests | — | — | `tests/fechas.test.js` ampliado de 27 a 53 casos (C7 territoriales, C8 17-sep-2029 y 20-sep-2030, C9 27-oct-2028 feriado / 31-oct-2028 hábil y traslado 2029, C10 20-jun-2028 y tabla USNO). Los 27 casos previos siguen pasando. |
| CI | — | — | Nuevo paso «Verificar oleada de feriados (C7-C10)» en `.github/workflows/ci.yml` (select de región, tabla territorial, función Ley 20.299, tabla de solsticios y fuente USNO). |

### Tabla de solsticios aplicada (USNO)

| Año | Solsticio de junio (hora Chile, UTC-4) | Feriado Ley 21.357 |
|---|---|---|
| 2026 | 21-jun 04:24 | 21-jun |
| 2027 | 21-jun 10:11 | 21-jun |
| 2028 | 20-jun 16:02 | **20-jun** |
| 2029 | 20-jun 21:48 | **20-jun** |
| 2030 | 21-jun 03:31 | 21-jun |
| 2031 | 21-jun 09:17 | 21-jun |
| 2032 | 20-jun 15:09 | **20-jun** |
| 2033 | 20-jun 21:01 | **20-jun** |
| 2034 | 21-jun 02:44 | 21-jun |
| 2035 | 21-jun 08:33 | 21-jun |

## Fuentes

- Ley 20.768 — https://www.bcn.cl/leychile/navegar?idLey=20768
- Ley 20.663 — https://www.bcn.cl/leychile/Navegar?idNorma=1050508
- Ley 20.215 / Código del Trabajo art. 35 ter — https://www.bcn.cl/leychile/navegar?idNorma=207436 · https://dt.gob.cl/legislacion/1624/w3-propertyvalue-157315.html
- Ley 20.299 — https://www.bcn.cl/leychile/navegar?idNorma=279294
- Ley 21.357 — https://bcn.cl/leychile/navegar?idNorma=1161743
- Ley 20.983 — https://www.bcn.cl/leychile/navegar?idNorma=1098384
- USNO Earth's Seasons — https://aa.usno.navy.mil/data/Earth_Seasons · API: https://aa.usno.navy.mil/api/seasons?year=2028&tz=-4

## Verificación

- `node tests/fechas.test.js` → **53 passed, 0 failed** (27 previos + 26 nuevos).
- Checks locales de CI (grep de contenido) → **OK**.
- Verificación funcional en Chromium headless sobre `index.html` (permiso general 25 d.h.):
  - **C7 Chillán**: ingreso 13-08-2026 → admisibilidad **viernes 21-08-2026** (antes 20-08-2026).
  - **C7 Arica**: ingreso 04-06-2027 → admisibilidad **lunes 14-06-2027** (salta el 07-06).
  - **C8**: ingreso 10-09-2029 → admisibilidad **jueves 20-09-2029** (antes 17-09-2029); ingreso 11-09-2030 → **lunes 23-09-2030** (antes 20-09-2030).
  - **C9**: ingreso 20-10-2028 → admisibilidad **lunes 30-10-2028** (antes 27-10-2028, feriado trasladado).
  - **C10**: ingreso 13-06-2028 → admisibilidad **miércoles 21-06-2028** (antes 20-06-2028, solsticio).

Log completo: [verificacion_oleada_feriados.txt](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/verificacion_oleada_feriados.txt)

## Evidencia visual

Capturas en Chromium headless (rama `fix/oleada-feriados-c7-c10`):

- **C7 — selector de región en el formulario:** ![C7 select](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C7_select_region.png)
- **C7 — Chillán, ingreso 13-08-2026 → admisibilidad 21-08-2026:** ![C7 Chillán](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C7_chillan_20ago.png)
- **C7 — Arica y Parinacota, ingreso 04-06-2027 → admisibilidad 14-06-2027:** ![C7 Arica](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C7_arica_7jun.png)
- **C8 — ingreso 10-09-2029 → admisibilidad 20-09-2029:** ![C8 2029](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C8_17sep_2029.png)
- **C8 — ingreso 11-09-2030 → admisibilidad 23-09-2030:** ![C8 2030](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C8_20sep_2030.png)
- **C9 — ingreso 20-10-2028 → admisibilidad 30-10-2028:** ![C9](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C9_traslado_31oct_2028.png)
- **C10 — ingreso 13-06-2028 → admisibilidad 21-06-2028:** ![C10](https://raw.githubusercontent.com/alejandroaguil-byte/calculadora-ley21826/fix/oleada-feriados-c7-c10/.evidencias/despues_C10_solsticio_20jun_2028.png)

> Capturas de «antes» (main) pendientes de contraste lado a lado: los valores anteriores se detallan en el log de verificación y en la tabla de arriba.
