# Mapa del ecosistema (`EcosystemMap.astro`)

**Dónde:** `src/components/EcosystemMap.astro`, usado en el dashboard (`src/pages/index.astro`) debajo de las 6 fichas.
**Por qué existe:** el principio 2 de `PRODUCT.md` ("el ecosistema por encima del módulo"). Antes, ninguna página mostraba cómo se conectan los módulos.

## Qué muestra

| Capa | Módulos | Fuente |
|------|---------|--------|
| Plataformas | CORE, OMNIO | `PRODUCT.md` y diagrama de arquitectura del equipo |
| Servicios compartidos | XENVIO, ION, EDGE (con SHELFTER) | `PRODUCT.md`; SHELFTER en `edge.astro` |
| Inteligencia (aparte) | AI, con FLUACY | `ai.astro` (FLUACY = ML forecasting) |

Las conexiones salen de CORE y de OMNIO hacia los 3 servicios y hacia AI. Cada una lleva una línea de texto básica. Los datos están en el frontmatter del componente (`platforms`, `services`, `intelligence`, `links`).

## Reglas

- **Solo información básica.** El diagrama de arquitectura interno tiene más detalle (submódulos y proveedores), pero se decidió **no publicarlo** y **no guardar su texto en el repo**. No añadas submódulos sin aprobación.
- **Sin cifras.** Si alguna vez se añaden, deben estar en "Evidence on Hand" de `PRODUCT.md` e ir en JetBrains Mono.
- **Nombres en mayúsculas**, con los nombres que el sitio ya usa.
- **Accesibilidad:** las líneas SVG son decorativas (`aria-hidden`). La lista "Cómo se conectan" es la versión en texto, y es la que se ve por debajo de 900px.

## Cómo funciona

- Las líneas se dibujan con JS a partir de la posición real de los nodos, y se recalculan con `ResizeObserver` y cuando cargan las fuentes.
- Al pasar el ratón o al enfocar un nodo con teclado, se resaltan sus conexiones y el resto se atenúa al 50 %. Si el ratón sale, se mantiene el resaltado del nodo que tiene el foco.
- `prefers-reduced-motion` desactiva las transiciones.
- AI va a la izquierda, con las plataformas en el centro, para que ninguna línea cruce un nodo.

## Abierto

- **ION y la facturación.** El diagrama sitúa los cobros de suscripciones en ION. `core.astro` presenta la "Automatización de Facturación" como función de CORE. El mapa sigue al diagrama. Hay que confirmar con producto cuál es el texto correcto en las dos páginas.
- **Relaciones directas CORE ↔ OMNIO e ION ↔ AI.** Las páginas de módulo las listan como "relacionados", pero el diagrama no las muestra. No están en el mapa.
- **Versión compacta en las páginas de módulo** ("estás aquí"). Se propuso y se dejó fuera de alcance.

Origen: tarea 4.2 (ver `PIPELINE-LOG.md`).
