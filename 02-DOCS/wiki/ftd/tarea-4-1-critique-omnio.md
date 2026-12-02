---
author: Noemi Vera
branch: harness-demo-noemi
status: in-progress
---

# Tarea 4.1 — Critique de /omnio con impeccable

## Intent
Auditar la página `/omnio` con `impeccable critique` y aplicar al menos 3 hallazgos (TASKS.md, Tarea 4.1).

## Scope
- `src/components/ProductPage.astro`: prop opcional `accessible` (por defecto `false`); solo OMNIO la activa.
- `src/pages/omnio.astro`: activa `accessible`.
- `HARNESS-LOG.md`: hallazgos aplicados y descartados.
- Fuera de alcance: los otros 5 módulos, cifras de producto, estructura de contenido.

## Checklist
- [x] Critique ejecutada con dos agentes aislados (prueba: snapshot en `.impeccable/critique/`)
- [x] 6 correcciones aplicadas (prueba: `npm run build` OK; HTML de `/omnio` con `alt=""` y 9 `aria-hidden`)
- [x] `/core` sin cambios (prueba: HTML sin clase `accessible`; captura con header original)
- [x] Header alineado en 1440px y 390px (prueba: capturas `impeccable shot`)
- [x] HARNESS-LOG.md escrito
- [ ] Screenshots de Noemi para el PR
- [ ] PR 1 → `altacrest/main`
- [ ] PR 2 (log) → `altacrest/rsc/knowledge`

## Evidence
- 2026-12-02: build sin errores; `detect` ya no reporta `low-contrast` en `.concept-number`.
- 2026-12-02: capturas confirman logo bajo el back link en `/omnio`; `/core` igual que antes.

## Next
Noemi revisa la página y saca capturas; luego push y PRs.
