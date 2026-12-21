# Informe de revisión externa — Codex CLI (gpt-6.3-astra, Full Access)

**Fecha:** 21-dic-2026 · **Revisor:** OpenAI Codex CLI 0.179.0, modelo gpt-6.3-astra, cuenta ChatGPT Pro del usuario
**Alcance:** revisión completa de `index.html` (calculadora Ley 21.826) — solo lectura, sin modificaciones
**Consumo:** 103.766 tokens (prueba de identidad previa: 30.838 tokens)
**Sesión:** proceso Hermes proc_71b049d8ddb7 (log completo retenido), directorio /Users/alejandroaguilar/proyectos/calculadora-ley21826

---

## HALLAZGOS CRÍTICOS (10)

**C1 | Fecha de resolución SEREMI calculada desde un hito incorrecto** — Los 40 d.h. comienzan al vencer el último plazo aplicable de las letras d) y e) del art. 118 bis, no al vencer el pronunciamiento DOM. La calculadora muestra una fecha que aún no se puede determinar. (Ley 21.826, art. 1 N.º 7 — bcn.cl idNorma=1225430) · Reproducción: permiso general ingresado 01/07/2026 → muestra SEREMI 02/10; si el último plazo vence 05/10, corresponde 01/12. · Fix: no mostrar fecha de resolución mientras falten los hitos reales.

**C2 | Omite el plazo para INTERPONER la reclamación** — Confunde los 40 d.h. para RESOLVER con los **30 días corridos** que tiene el interesado para reclamar (desde publicación/notificación). Riesgo de pérdida del recurso. (LGUC arts. 118 bis y 190) · Reproducción: proyecto de 50 d.h. ingresado 01/07/2026 con inadmisibilidad notificada 06/07 → reclamar vence 05/08, la página dice reclamar desde el 10/09. · Fix: separar explícitamente ambos plazos.

**C3 | Silencio administrativo presentado como automático** — El silencio negativo requiere presentación expresa del solicitante ante la DOM; sin ella la DOM conserva su obligación de pronunciarse. (DDU 555, 3.3.1) · Reproducción: permiso general 01/07/2026 → la UI marca "SILENCIO" el 06/08 sin presentación alguna. · Fix: cambiar a "posibilidad de invocar silencio negativo".

**C4 | Aplica retroactivamente la Ley 21.826** — Acepta expedientes anteriores al 24/06/2026 y les aplica los plazos nuevos; las disposiciones transitorias diferencian solicitudes y reclamaciones. (DDU 555, 2.2) · Reproducción: permiso del 23/06/2026 → calcula bajo régimen nuevo. · Fix: bloquear o regir por régimen anterior.

**C5 | Recepción definitiva siempre calculada a 25 días** — La opción `rec` ignora carga de ocupación, informe favorable y obra menor. · Reproducción: recepción de obra menor ingresada 01/07/2026 → devuelve 06/08; corresponden 15 d.h. (23/07). · Fix: separar etapa del trámite de características del proyecto.

**C6 | Ingresos electrónicos en día inhábil adelantan los vencimientos** — La presentación electrónica en día inhábil se entiende realizada el primer día hábil siguiente. (Ley 19.880 art. 25; DDU 555 3.2.12) · Reproducción: ingreso sábado 01/08/2026 → admisibilidad 07/08; corresponden 10/08. · Fix: normalizar el ingreso antes de sumar el plazo.

**C7 | Omisión de feriados territoriales** — Falta 20-ago (Chillán y Chillán Viejo, Ley 20.768) y 7-jun (Arica y Parinacota, Ley 20.663). · Reproducción: permiso en Chillán ingresado 13/08/2026 → entrega 20/08 y 17/09; corresponden 21/08 y 21/09. · Fix: solicitar comuna/región y aplicar feriados territoriales.

**C8 | Faltan feriados adicionales de septiembre (Ley 20.215, art. 35 ter)** — Solo implementa Ley 20.983; faltan las combinaciones lunes 17 y viernes 20. · Reproducción: ingreso 10/09/2029 → admisibilidad 17/09 en vez de 20/09; ingreso 11/09/2030 → 20/09 en vez de 23/09. · Fix: incorporar ambas condiciones adicionales.

**C9 | El 31 de octubre SÍ tiene traslado legal** — La premisa de feriado fijo es incorrecta: Ley 20.299 art. 2 traslada al viernes anterior si cae martes, al viernes de esa semana si cae miércoles. · Reproducción: ingreso 20/10/2028 → admisibilidad 27/10 (será feriado); corresponde 30/10. · Fix: función específica de traslado Ley 20.299.

**C10 | Solsticio fijado al 21 de junio** — La Ley 21.357 es el día efectivo del solsticio; en 2028 cae el **20 de junio** (verificado con US Naval Observatory) y el motor devuelve 20/06 como fecha hábil. · Reproducción: ingreso 13/06/2028 → admisibilidad 20/06, que es el solsticio de 2028. · Fix: fechas astronómicas por año o bloquear años sin calendario validado.

## HALLAZGOS MEDIOS (9)

**M1 | Resultados obsoletos tras editar el formulario** — Cambiar fecha/trámite no invalida los resultados anteriores; tampoco un error de validación los limpia. · Fix: invalidar ante eventos input/change.

**M2 | No contempla el ciclo de observaciones y segunda revisión** — Un expediente observado sigue en tramitación (60 días corridos para subsanar + nueva revisión); la calculadora muestra el itinerario único hacia la reclamación. (DDU 555, tabla 4) · Fix: limitar explícitamente el cálculo a primera revisión sin observaciones.

**M3 | Categorías de trámite superpuestas** — Un proyecto ≥1.000 personas con revisor independiente satisface 3 opciones del select (15/30/50 d.h.). · Fix: características independientes con prioridad automática.

**M4 | Calendario futuro sin límite de confianza** — El motor calcula cualquier año como si tuviera todos los feriados verificados (el pie dice 2026–2027). · Fix: validar todos los años recorridos por cada cálculo.

**M5 | "Hoy" usa UTC en vez de la fecha chilena** — `toISOString()` en las últimas horas del día en Chile carga el día siguiente en el ejemplo. · Fix: `Intl.DateTimeFormat` con timezone America/Santiago.

**M6 | WhatsApp conserva datos del expediente anterior** — El CTA se actualiza solo al calcular; un cambio posterior sin recalcular envía datos distintos de los mostrados. · Fix: vincular CTA al último cálculo válido.

**M7 | Captación de expedientes ficticios** — El "ejemplo rápido" dispara el flujo comercial presentando la fecha de ejemplo como ingreso real. · Fix: marcar simulación y usar mensaje genérico.

**M8 | CTA confunde lista de espera con activación de alertas** — El mensaje de WhatsApp no menciona que es lista de espera ni qué sucede después. · Fix: "Unirme a la lista de espera" + explicar el siguiente paso.

**M9 | Resultados sin anuncio accesible (WCAG 2.2, 4.1.3)** — El scroll no traslada el foco ni anuncia los resultados a tecnologías asistivas. · Fix: región de estado accesible (aria-live).

**M10 | Tabla omite el plazo SEREMI anterior** — El régimen previo ya tenía 40 d.h. de resolución (LGUC art. 118 bis letra f anterior); el guion induce a pensar que no existía. · Fix: mostrar el plazo anterior.

## HALLAZGOS MENORES (4)

**m1** | El enlace alternativo de WhatsApp apunta al mismo destino con el mismo mensaje (no es alternativa real). · **m2** | El label de "Recepción definitiva" filtra texto interno al mensaje de WhatsApp. · **m3** | Fechas > año 9999 producen resultados corruptos ("martes undefined de febrero de +010000"). · **m4** | `scrollIntoView` ignora `prefers-reduced-motion`.

---

## Key learnings del revisor (textual)

1. **El riesgo principal es jurídico:** contar correctamente los días no sirve si el acontecimiento que inicia el plazo es incorrecto.
2. **No recomendaría publicar esta versión como calculadora de vencimientos legales** hasta resolver los hallazgos críticos.

*Revisión exclusivamente de lectura. Ejecuté las funciones JavaScript en memoria y contrasté los resultados con normativa oficial. No modifiqué archivos ni envié mensajes de WhatsApp. La accesibilidad se revisó estáticamente, sin lector de pantalla real.*
