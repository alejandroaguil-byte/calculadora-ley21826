# PR final v1 — cierre de reservas técnicas del veredicto APTO CON RESERVAS

Rama **`release/v1-final`** (creada desde `main` en `ae1a9d7`). Ejecuta las 2 reservas técnicas y los 2 ajustes menores del informe [`docs/informe-gemini-2a-pasada-2026-12-21.md`](../docs/informe-gemini-2a-pasada-2026-12-21.md), sin modificar el motor de feriados ni `sumaHabiles`.

## Qué cambió por reserva y ajuste

| Ítem | Qué cambió | Archivo(s) |
|---|---|---|
| **Reserva 1 (residuo N15)** | Eliminada la cita caduca `, incluido su art. 5° transitorio sobre regularización` del footer de fuentes. Se conservan intactas las demás fuentes (BCN LGUC `idNorma 13560`, Leyes 21.826, 20.898, 20.234, DDU 525/555) y todas las leyes de feriados vigentes (2026–2035). | `index.html` (`<footer>`) |
| **Reserva 2 (H1)** | Eliminada la tabla comparativa de 1 fila (40 vs. 40 d.h.) y la nota interna «no se verificaron en esta revisión» de la sección de referencia. Encabezado ajustado a «Referencia: reglas clave de la Ley 21.826» y bloque de reglas clave contenido en `.card` para mantener coherencia visual sin huecos de layout. Actualizada únicamente la aserción literal `(c)` de `tests/flujo.test.js` que exigía la celda eliminada, manteniendo 82/82 aserciones. | `index.html`, `tests/flujo.test.js` |
| **H2 (menor)** | Ajustado `details.notas summary` de `list-style-position:outside;margin-left:2px` a `list-style-position:inside;padding:4px 0` para que el marcador ▸ quede alineado con el contenido de la tarjeta en móvil 375 px (17 px desde el borde izquierdo de `.card`, coincidiendo con `.etapa .fecha`). | `index.html` (`<style>`) |
| **H3 (menor)** | Añadida la fuente `art. 144 LGUC (recepción definitiva)` en el footer de fuentes. | `index.html` (`<footer>`) |

## Verificación de ausencia de la cita caduca (grep en todo `index.html`)

Comando ejecutado:

```bash
grep -nE "art\. 5° transitorio|transitorio|1976|no se verificaron|<table" index.html
```

Resultado: **0 coincidencias** (código de salida `1` — ninguno de esos patrones existe en todo `index.html`).

Verificación de presencia de H3 en el footer:

```bash
grep -n "art\. 144 LGUC" index.html
```

Resultado: línea 175 (`<footer>` contiene `art. 144 LGUC (recepción definitiva)`), además de las referencias existentes en la lógica de recepción definitiva (líneas 297, 411, 443 y 447).

## Verificación local (tests y Chromium headless)

- `node tests/fechas.test.js` → **53 passed, 0 failed** (motor de feriados intacto byte a byte respecto a `ae1a9d7`).
- `node tests/flujo.test.js` → **82 passed, 0 failed** (solo se ajustó la aserción literal de la fila eliminada en H1).
- Check mínimo CI: `id="ctaBtn"` presente y sin `Ley 21.243` → **OK**.
- Chromium headless (`Google Chrome --headless=new`, `file://index.html`):
  - Escritorio `1280×900`: `hasTransitorio=false`, `has1976=false`, `hasNoSeVerificaron=false`, `tables=0`, `hasArt144Footer=true`, `hasFeriadosFooter=true`, sección final titulada «Referencia: reglas clave de la Ley 21.826».
  - Móvil `375×812` (permiso general, `2026-07-01`): `listStylePosition="inside"`, `padding="4px 0"`, `cardLeft=14px`, `summaryLeft=31px`, `fechaLeft=31px` (`gapCardToSummary=17px`, alineado con `.fecha`), `overflowX=false`.

## Lista de 2 capturas para el padre

1. **Footer corregido y sección de referencia sin tabla (escritorio 1280 px):** confirma la eliminación de «art. 5° transitorio», la inclusión de «art. 144 LGUC (recepción definitiva)», la preservación de las leyes de feriados y la sección «Referencia: reglas clave de la Ley 21.826» sin tabla ni nota interna.
   → `.evidencias/despues_final_footer.png`
2. **Móvil 375 px con `<details>` / `<summary>` bien espaciado:** confirma en viewport 375×812 que el marcador ▸ de «Notas y advertencias legales (6)» queda alineado dentro de la tarjeta (17 px desde el borde, alineado con las fechas) sin tocar el borde izquierdo ni generar desborde horizontal.
   → `.evidencias/despues_final_movil_375_details.png`
