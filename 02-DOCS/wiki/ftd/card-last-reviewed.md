---
author: Jorge G. Escobar Rodriguez
branch: test-harness-jorge-escobar
status: in-progress
---
# Fecha de última revisión en las tarjetas de módulo

## Intent
Cada tarjeta del dashboard muestra la fecha de la última revisión de su módulo.

## Scope
- Dentro: `src/pages/index.astro` (dato) y `src/components/ProductCard.astro` (render).
- Fuera: páginas de detalle, `PRODUCT.md`, `CLAUDE.md`, dependencias y refactors.

## Checklist
- [x] `lastReviewed` en los 6 módulos. Prueba: diff.
- [x] La tarjeta muestra la fecha sin desfase de zona horaria. Prueba: `/` servido con `TZ=America/Los_Angeles`.
- [x] El proyecto compila. Prueba: `npm run build`.

## Evidence
- Diff: 6 líneas `lastReviewed` en `index.astro`.
- `/` con `TZ=America/Los_Angeles`, HTTP 200: CORE, OMNIO, XENVIO "15 de diciembre de 2026"; ION, EDGE, AI "1 de diciembre de 2026".
- `npm run build`: "Complete!".
- Flecha del hover: solapaba la fecha a 340px (6/6). Con `padding-right: 1.75rem`: 0/6 a 340, 358 y 396px.
- Revisor de contexto limpio: 0 defectos; 1 duda sobre otros usos de `ProductCard` (solo `index.astro`).
- Tests: no ejecutados (el proyecto no tiene). Escaneo de seguridad: no ejecutado.
- `rsc risk` da tier 2 sobre la rama completa contra `origin/main` (archivos de harness de commits previos); los dos archivos de este cambio son `default`. No se escaló a ASDD.

## Next
Implementado, verificado (build y 6 fechas repetidos antes del commit) y commit aprobado en la rama actual. Sin fusionar: push y PR los hace la persona. `status` sigue en `in-progress` hasta que la rama llegue a `main`; entonces pasa a `done`.
