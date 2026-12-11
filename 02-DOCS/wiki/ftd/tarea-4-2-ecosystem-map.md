---
author: Gutber Gomez
branch: harness-demo-gutberblanco
status: in-progress
---
# Tarea 4.2 — Pipeline multi-agente: mapa del ecosistema

## Intent
Nueva sección "Cómo encaja el ecosistema" en el dashboard: un mapa que muestra cómo se conectan
los módulos (principio 2 de PRODUCT.md, hoy ausente). Hecho como pipeline: diseño (`impeccable shape`)
→ implementación → verificación (`review`, `verify`, `impeccable detect`) → documentación.

## Scope
- Dentro: `src/components/EcosystemMap.astro` (nuevo) y su uso en `src/pages/index.astro`, debajo de las 6 fichas.
- Fuera: páginas de módulo / `ProductPage.astro` (decisión del usuario: opción a); detalle interno
  del diagrama de arquitectura (confidencialidad); guardar el texto del diagrama (decisión del usuario).
- Brief aprobado (2026-12-10): plataformas CORE, OMNIO → servicios XENVIO, ION, EDGE (con SHELFTER);
  AI aparte, alimentado por FLUACY. Conexiones con una línea básica de texto, sin submódulos.

## Checklist
- [x] 1. Componente con nodos enlazados, líneas SVG y resaltado en hover/foco — prueba: captura 1440.
- [x] 2. Lista de conexiones en texto (accesible, móvil) — prueba: captura 390 sin desbordes.
- [x] 3. Reglas DESIGN.md (oscuro, sin sombra en reposo, caps, 1px, reduced-motion) — prueba: detect sin hallazgos del componente.
- [x] Build `npm run build`.
- [x] `rsc risk` + reviewer según tier (verify skill no ejecutada; evidencias manuales arriba).
- [x] `PIPELINE-LOG.md` + artículo wiki (`02-DOCS/wiki/design/ecosystem-map.md`).

## Evidence
- 1: captura 1440: 3 columnas (AI | plataformas | servicios), líneas sin cruzar nodos. Desvío del brief: AI a la izquierda en vez de a la derecha, para no cruzar líneas sobre los servicios. Hover/foco NO verificado visualmente (sin navegador interactivo).
- 1b: etiquetas de columna desalineadas en la 1.ª captura → nodos en `.eco-col-nodes` centrados, etiquetas arriba; re-captura OK.
- 2: capturas 820 y 390: columnas apiladas, SVG oculto, lista de conexiones legible.
- 3: detect en / (1440, 390): 0 hallazgos en elementos eco-*; los presentes son previos (hero, tags, footer). Fuente: 4 avisos documentados en DESIGN.md (falsos positivos) + 1rem → 1.05rem corregido.
- Build: exit 0.
- rsc risk: tier 1 → reviewer: 0 blockers. Corregidos: reduced-motion (especificidad), foco vs pointerleave, atenuado 0.35→0.5. Mantenidos (fuente: diagrama aprobado): etiquetas ION/facturación, canales de venta, OMNIO→EDGE. Descartado: CORE↔OMNIO, ION↔AI. Build exit 0 tras cambios.
- Hover/foco: pendiente de prueba manual en navegador.

## Next
Probar hover/foco a mano en http://localhost:4321; luego commit y PRs (código → main, log → rsc/knowledge), con confirmación del usuario.
