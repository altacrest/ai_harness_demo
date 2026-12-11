# PIPELINE-LOG — Tarea 4.2: mapa del ecosistema

**Autor:** Gutber Gomez · **Rama:** `harness-demo-gutberblanco` · **Fecha:** 2026-12-10
**Resultado:** nueva sección "Cómo encaja el ecosistema" en el dashboard (`src/components/EcosystemMap.astro`, usado en `src/pages/index.astro`).

Cada fase la hizo un agente o una skill distinta, con un rol propio. Cada fase corrigió algo de la anterior.

---

## Fase 1 — Diseño (`impeccable shape`)

**Qué se le pidió:** convertir la idea "mapa del ecosistema" en un brief de diseño, sin escribir código.

**Qué generó:**
- **Primera propuesta:** un recorrido lineal de la orden (OMNIO → CORE → EDGE → XENVIO), con AI arriba e ION abajo. Ese orden era una suposición: no estaba en `PRODUCT.md`. El agente lo marcó como "a validar".
- **Corrección humana:** el equipo compartió un diagrama de arquitectura real. El diagrama muestra **dos plataformas** (CORE y OMNIO) que usan **servicios compartidos**. No es una cadena. El brief se rehízo con esa forma.
- **Decisiones del usuario sobre el brief:**
  - AI va aparte.
  - Los nombres siguen el estándar del sitio (SHELFTER, FLUACY).
  - Solo se muestra información básica, por confidencialidad: nada de submódulos internos.
  - El texto del diagrama no se guarda en el repo.
  - La sección va solo en el dashboard.
- **Hallazgo del agente al cruzar fuentes:** el sitio ya ubica a FLUACY dentro de AI, como ML forecasting (`ai.astro`). Eso permitió representar AI como una capa alimentada por FLUACY sin inventar nada.

**Brief aprobado:**
- Tres capas: plataformas → servicios compartidos, y AI aparte.
- Nodos enlazados a cada módulo.
- Líneas SVG que se resaltan al pasar el ratón o al enfocar con teclado.
- Una lista de conexiones en texto como alternativa accesible y para móvil.

## Fase 2 — Implementación (agente principal, siguiendo `DESIGN.md` y `PRODUCT.md`)

**Qué generó:** `EcosystemMap.astro`, sin librerías: Astro, SVG, CSS y un poco de JS.
- Las líneas se calculan con JS a partir de la posición real de los nodos, y se recalculan con `ResizeObserver`.
- Las líneas llevan `aria-hidden`. La información real está en la lista de texto.
- Por debajo de 900px, el SVG se oculta y las columnas se apilan.

**Qué corrigió sobre el brief:**
- **AI a la izquierda en vez de a la derecha.** Con AI a la derecha, las líneas de las plataformas hacia AI cruzaban la columna de servicios. Con las plataformas en el centro, ninguna línea cruza un nodo. AI sigue apartado, con borde discontinuo, y sigue apareciendo el último en móvil y en el orden de lectura.

**Autocorrección después de mirar el render:**
- Las etiquetas de columna quedaban a alturas distintas. Se alinearon arriba y los nodos quedaron centrados debajo.
- El detector marcó un tamaño de letra fuera de la escala (1rem). Se cambió a 1.05rem, que sí está documentado.

## Fase 3 — Verificación (`impeccable detect` + skill `review` en contexto limpio)

**Detector:** dashboard a 1440 y 390.
- 0 hallazgos en el mapa. Los hallazgos que aparecen ya existían antes: hero, tags de las fichas y footer.
- 4 avisos del código fuente eran falsos positivos: valores documentados en `DESIGN.md`.

**`rsc risk`:** tier 1, así que hubo un revisor independiente con contexto limpio.

**Revisor (`review`):** 0 bloqueantes, 3 a corregir y 3 menores.

| # | Hallazgo | Decisión |
|---|----------|----------|
| 1 | La etiqueta CORE → ION atribuye "facturación" a ION, pero la página de CORE presenta la facturación como función propia | **Mantenido.** Viene del diagrama de arquitectura (cobros de suscripciones vía ION), que el revisor no tenía. Queda señalado como tensión con el texto de `core.astro`. |
| 2 | "Canales de venta" (OMNIO → ION) y la conexión OMNIO → EDGE no tienen fuente en el sitio | **Mantenido.** También vienen del diagrama, y el usuario aprobó el brief. |
| 3 | `prefers-reduced-motion` no anulaba el fundido de las líneas (problema de especificidad CSS) y el fundido de salida saltaba de golpe | **Corregido.** La transición pasa a la regla base; ahora la regla de movimiento reducido gana. |
| 4 | Si el ratón sale de un nodo, se pierde el resaltado del nodo que tiene el foco del teclado | **Corregido.** Al salir el ratón, se vuelve al nodo enfocado. |
| 5 | Faltan las relaciones CORE ↔ OMNIO e ION ↔ AI, que las páginas de módulo sí listan | **Descartado.** El diagrama no muestra esas conexiones directas, y añadirlas sería inventar. |
| 6 | Los nodos atenuados al 35 % quedan por debajo de AA | **Corregido** a 50 %. Es un estado temporal de hover, y el mismo texto se lee en la lista. |

**Lo que no se verificó:** el resaltado al pasar el ratón o al enfocar con teclado no se vio en pantalla, porque no había navegador interactivo. El revisor lo validó leyendo el código. Hay que probarlo a mano antes de abrir el PR.

## Fase 4 — Documentación

- Este archivo.
- Artículo en la wiki: `02-DOCS/wiki/design/ecosystem-map.md`, con qué es el componente, de dónde salen sus datos y qué queda abierto.
- Seguimiento FTD: `02-DOCS/wiki/ftd/tarea-4-2-ecosystem-map.md`.

## Aprendizajes

- **Cada agente vio cosas distintas porque tenía información distinta.** El revisor no conocía el diagrama, así que marcó como "sin fuente" lo que sí la tenía. Por otro lado, detectó una tensión real entre el diagrama y el texto del sitio (la facturación) que nadie había visto. Contrastar fuentes es exactamente el trabajo de la fase de verificación.
- **El humano en el bucle cambió el diseño.** Sin el diagrama, el mapa habría mostrado un recorrido inventado. El agente marcó su suposición, y eso permitió corregirla a tiempo.
- **La verificación por render encuentra lo que el código no muestra:** etiquetas desalineadas, o un CSS que parece correcto pero pierde por especificidad.
