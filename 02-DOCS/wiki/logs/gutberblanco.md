# Log de trabajo — Gutber Gomez

## Tarea asignada
- **Número:** 4.2
- **Título:** Pipeline multi-agente: diseño → código → verificación
- **Nivel:** ⚡ Software Factory
- **Resultado:** nueva sección "Cómo encaja el ecosistema" en el dashboard (`src/components/EcosystemMap.astro`).

## Decisiones tomadas
- **Elegí un mapa del ecosistema, no `/roadmap` ni "Integraciones".** Esas dos ideas necesitaban datos que `PRODUCT.md` no tiene, y el proyecto prohíbe inventarlos. El mapa cubre algo que faltaba: el principio 2 de `PRODUCT.md`, "el ecosistema por encima del módulo".
- **Usé un diagrama de arquitectura real en vez de la suposición del agente.** La primera propuesta era un recorrido lineal (OMNIO → CORE → EDGE → XENVIO), y el propio agente lo marcó como "a validar". El diagrama del equipo mostraba otra forma: 2 plataformas (CORE, OMNIO) que usan servicios compartidos (XENVIO, ION, EDGE).
- **Solo información básica, por confidencialidad.** El diagrama tiene submódulos internos y proveedores, que no se publican. Decidí además no guardar el texto del diagrama en el repo.
- **AI va aparte, alimentado por FLUACY.** El sitio ya define FLUACY como ML forecasting dentro de AI (`ai.astro`). Así AI encaja sin inventar nada.
- **Los nombres siguen el estándar del sitio:** SHELFTER, FLUACY, en mayúsculas (Caps Name Rule).
- **AI se colocó a la izquierda y no a la derecha, como decía el brief.** Con las plataformas en el centro, ninguna línea cruza por encima de un nodo.
- **Las líneas son SVG decorativo (`aria-hidden`).** La información real está en la lista "Cómo se conectan", que también es lo que se ve en móvil.
- **Solo en el dashboard, no en las páginas de módulo,** para mantener el alcance acotado.

## Archivos modificados
- `src/components/EcosystemMap.astro`: nuevo componente con nodos, líneas SVG, resaltado al pasar el ratón o al enfocar con teclado, y la lista de conexiones.
- `src/pages/index.astro`: importa el mapa y lo muestra debajo de las 6 fichas.
- `PIPELINE-LOG.md`: registro de las 4 fases del pipeline.
- `02-DOCS/wiki/design/ecosystem-map.md`: artículo de la wiki sobre el componente, de dónde salen sus datos y qué queda abierto.

## El pipeline
| Fase | Agente / skill | Qué aportó |
|------|----------------|------------|
| 1. Diseño | `impeccable shape` | Brief aprobado, rehecho con el diagrama real |
| 2. Implementación | Agente principal | Componente según `DESIGN.md`; alineó las etiquetas tras mirar el render |
| 3. Verificación | `impeccable detect` + `review` (revisor con contexto limpio) | 0 hallazgos del detector en el mapa. El revisor: 0 bloqueantes, 3 correcciones aplicadas, 2 etiquetas mantenidas y 1 sugerencia descartada |
| 4. Documentación | — | `PIPELINE-LOG.md` + artículo de la wiki |

## Aprendizajes
- **Cada agente ve según la información que tiene.** El revisor marcó como "sin fuente" unas etiquetas que salían del diagrama, porque no lo conocía. Aun así, encontró una tensión real: el diagrama sitúa la facturación en ION, mientras que `core.astro` la presenta como función de CORE.
- **El humano en el bucle cambió el diseño.** Que el agente marcara su suposición permitió corregirla antes de escribir código.
- **Mirar el render encuentra lo que el código no muestra:** etiquetas desalineadas, o una regla de `prefers-reduced-motion` que perdía por especificidad CSS.
- **Lo que más costó:** decidir qué parte del diagrama mostrar sin exponer detalle interno.
- **Qué haría diferente:** darle al revisor todas las fuentes desde el principio, o guardar un resumen aprobado de la arquitectura en la wiki para que los agentes puedan consultarlo.

## Pendiente
- Confirmar con producto quién hace la facturación (¿ION o CORE?) y si existen las relaciones directas CORE ↔ OMNIO e ION ↔ AI.
- Probar a mano en el navegador el resaltado al pasar el ratón y al navegar con Tab.

## Screenshots
- **Escritorio (1440px):** tres columnas: INTELIGENCIA (AI con FLUACY, borde discontinuo), PLATAFORMAS (CORE, OMNIO) y SERVICIOS COMPARTIDOS (XENVIO, ION, EDGE con SHELFTER), unidas por líneas finas. Debajo, la lista "Cómo se conectan" en dos columnas.
- **Móvil (390px):** columnas apiladas (plataformas, servicios, AI) sin líneas, seguidas de la lista de conexiones.
- (Adjuntar las capturas en el PR.)

## Referencia a PR
- PR #9 en altacrest/ai_harness_demo: https://github.com/altacrest/ai_harness_demo/pull/9
