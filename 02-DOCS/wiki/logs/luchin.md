# Log de trabajo — Luis Valencia Estrada

## Tarea asignada
- **Número:** 4.4
- **Título:** Auditoría de Design System con agente
- **Nivel:** ⚡ Software Factory

- **Número:** 1.3
- **Título:** Mejorar la página About
- **Nivel:** 🟢 Fácil

## Cómo elegí las tareas
- Antes de elegir, revisé los PRs abiertos y cerrados del repo (`gh pr list --state all`) y los forks de los compañeros.
- La 4.1 ya la tenían tres personas, y la 4.2 y la 4.3 ya estaban tomadas. La 4.4 y la 1.3 estaban libres.
- La 1.1 aparece con un PR cerrado, así que también sigue libre.

## Decisiones tomadas
- **Solo modifiqué archivos que no toca ningún PR abierto** (`BaseLayout.astro`, `about.astro`). Revisé los archivos de los PRs #1, #5, #7 y #9 antes de corregir, para no generar conflictos.
- **Foco visible global en `BaseLayout.astro`**: tres compañeros detectaron por separado que no había `:focus-visible` y lo resolvieron solo en su componente. Lo traté como un problema de todo el sitio y lo resolví una vez en el layout. Sus estilos locales siguen funcionando encima.
- **Eliminé tokens fuera del sistema** (`--shadow-card`, `--accent-pink`, `--bg-secondary`, `--border-glow`): no se usaban, y uno contradecía la Flat-At-Rest Rule. Un token disponible invita a usarlo.
- **No corregí las cifras en Inter de `xenvio.astro` y `ai.astro`**: hacerlo exige cambiar `ProductPage.astro`, que está en los PRs #1 y #7. Lo dejé reportado en `AUDIT-LOG.md`.
- **No corregí "Console Ink Muted" en texto legible**: `DESIGN.md` lo reconoce como deuda conocida y la propia spec de Hero Metrics lo pide. Necesita una decisión del equipo, no de una persona.
- **En la sección Tecnologías no incluí Node.js ni Python**, aunque la tarea los menciona: ninguna fuente del proyecto dice qué módulo los usa. Solo usé tecnologías que ya documentan las páginas de cada módulo (principio 3 de `PRODUCT.md`: solo datos verificados). Por eso XENVIO no aparece en esa sección.
- **No ejecuté el binario de la skill `impeccable`**: se descarga de internet y puede subir el reporte a un servicio externo. La auditoría se hizo leyendo el código con el playbook `audit` de la skill.
- **No agregué `package-lock.json` al commit**: lo modificó `npm install` y no es parte del trabajo.

## Hallazgos importantes de la auditoría
- Dos cifras **sin fuente** que contradicen `PRODUCT.md`: "99.99% de uptime SLA" (`omnio.astro`) y "100% de eventos facturables" (`core.astro`). Están en archivos de otros PRs; quedan reportadas para que sus autores las revisen.

## Archivos modificados
- `src/layouts/BaseLayout.astro` — Foco visible global y `::selection`; eliminación de tokens sin uso.
- `src/pages/about.astro` — Correcciones de la auditoría (cifras en mono, tamaños y tracking según `DESIGN.md`) y contenido nuevo de la 1.3 (2 métricas, Tecnologías, Certificaciones).
- `AUDIT-LOG.md` (nuevo) — Reporte de la auditoría regla por regla.

## Aprendizajes
- Cómo funciona el flujo fork → clone → rama → commit → push → PR, y la diferencia entre `origin` (mi fork) y `upstream` (el repo original).
- `PRODUCT.md`, `DESIGN.md` y `AGENTS.md` son el contexto que lee la IA: sin ellos el agente inventa colores, tamaños y datos.
- El agente encuentra rápido las fallas mecánicas, pero las decisiones de qué corregir y qué no fueron humanas.
- Coordinarse sin hablar es posible: los PRs y los logs de los compañeros dicen qué tareas y archivos están tomados.
- Lo que más me costó: (completar)
- Qué haría diferente: (completar)

## Screenshots
- Página About con métricas, Tecnologías y Certificaciones, y foco de teclado: ver PR #11.

## Referencia a PR
- PR #11 en altacrest/ai_harness_demo
