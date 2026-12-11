# AUDIT-LOG — Tarea 4.4: Auditoría de Design System con agente

- **Autor:** luchin
- **Fecha:** 2026-12-11
- **Rama:** `harness-demo-luchin`
- **Base auditada:** `main` @ `b3bf31b`
- **Agente:** Claude Code, siguiendo el playbook `audit` de la skill `impeccable` (`.claude/skills/impeccable/reference/audit.md`) y las reglas de `DESIGN.md` y `PRODUCT.md`.

## Cómo se hizo

1. Se listaron todas las **Named Rules** y los **Do's and Don'ts** de `DESIGN.md`, más el principio 3 de `PRODUCT.md` ("Solo datos verificados").
2. El agente revisó el código de cada página (`src/pages/*.astro`), los componentes (`ProductCard`, `ProductPage`) y el layout (`BaseLayout`) contra esas reglas.
3. Antes de corregir, se revisaron los PRs abiertos de compañeros (#1, #5, #7, #9) para no tocar los mismos archivos y evitar conflictos.

**Decisión:** no se ejecutó el binario `scripts/impeccable` (detector y `audit-storage`). Se descarga de internet y puede subir el reporte a un servicio externo. La auditoría se hizo leyendo el código fuente, como indica la propia skill cuando el lanzador no se usa ("read the existing project context directly").

## Reporte por regla y página

| Regla | Página / archivo | ¿Cumple? | Detalle |
|-------|------------------|----------|---------|
| The Night Shift Rule | Todas | ✅ | Solo tema oscuro; ningún fondo claro en `src/` |
| The Flat-At-Rest Rule | `ProductCard.astro` | ✅ | La única sombra es la del hover (Lift + Accent Halo) |
| The Flat-At-Rest Rule | `BaseLayout.astro` | ⚠️ → ✅ | Existía el token `--shadow-card` (sombra en reposo), sin uso. Eliminado para que nadie lo use por error |
| Don't: bordes de más de 1px | Todas | ✅ | Todos los bordes son de 1px |
| The Instrument Readout Rule | `index.astro` (hero) | ✅ | Cifras del hero en JetBrains Mono |
| The Instrument Readout Rule | `about.astro` (métricas) | ✅ | Cifras en mono, pero a 1.5rem en vez de Data (2rem) → corregido |
| The Instrument Readout Rule | `about.astro` (módulos) | ❌ → ✅ | "50+" y "100M+" en Inter dentro del texto de XENVIO → corregido |
| The Instrument Readout Rule | `xenvio.astro` | ❌ | "50+ carriers", "100M+ labels", "100 millones" en Inter (subtítulo, conceptos y conclusiones). No corregido: ver "Pendientes" |
| The Instrument Readout Rule | `ai.astro` | ❌ | "<50ms" en Inter en las conclusiones. No corregido: ver "Pendientes" |
| The Instrument Readout Rule | `index.astro` (ficha XENVIO) | ❌ | "50+ carriers" en Inter en la descripción. No corregido: archivo en el PR #9 |
| The Caps Name Rule | `about.astro` | ⚠️ → ✅ | Nombres de módulo sin tracking abierto (0.05em) y `alt="Novacrest"` en minúsculas → corregido |
| The Caps Name Rule | `ai.astro`, `about.astro` | ⚠️ | "Novacrest Intelligence" en minúsculas. `PRODUCT.md` lo lista así como marca asociada: se deja y se anota como ambigüedad |
| Typography: encabezados de sección 1.2rem/700 | `about.astro` | ❌ → ✅ | Estaban a 1.15rem → corregido |
| Typography: Label de métricas (mayúsculas, tracking 0.1em) | `about.astro` | ❌ → ✅ | Etiquetas sin mayúsculas ni tracking → corregido |
| Don't: Console Ink Muted para texto legible | `about`, `index`, `ProductCard`, `ProductPage`, footer | ❌ | Contraste 3.55:1, no llega a AA. `DESIGN.md` lo reconoce como **deuda conocida** y la spec de Hero Metrics lo pide para las etiquetas. No se cambia sin decisión del equipo |
| Do: color por `--card-accent` / `--page-accent` | Fichas y páginas de módulo | ✅ | Correcto |
| Do: logos oficiales de `public/logos/` | Todas | ✅ | Correcto |
| Paleta de tokens | `BaseLayout.astro` | ⚠️ → ✅ | `--accent-pink` no existe en `DESIGN.md`; `--bg-secondary` y `--border-glow` sin uso. Eliminados |
| Accesibilidad: foco visible por teclado | Todo `src/` | ❌ → ✅ | No había ningún `:focus-visible`. Se agregó un anillo global Signal Lime en `BaseLayout` |
| PRODUCT.md, principio 3: solo datos verificados | `omnio.astro` | ❌ | "99.99% de uptime SLA garantizado" no está en Evidence on Hand. No corregido: archivo en el PR #1 |
| PRODUCT.md, principio 3: solo datos verificados | `core.astro` | ⚠️ | "100% de eventos facturables capturados" es una cifra sin fuente. No corregido: archivo en el PR #7 |

## Correcciones aplicadas

1. **Foco visible global** (`BaseLayout.astro`): `:focus-visible` con contorno de 2px en Signal Lime y `::selection` con el color de la marca.
   - **Por qué:** tres compañeros (PRs #1, #5 y #7) encontraron por separado la falta de foco visible y lo corrigieron solo en su componente. Es un problema sistémico: se resuelve una vez en el layout. Sus estilos locales siguen aplicando por encima del global.
2. **Tokens fuera del sistema** (`BaseLayout.astro`): eliminados `--shadow-card`, `--accent-pink`, `--bg-secondary` y `--border-glow`.
   - **Por qué:** ninguno se usa; `--shadow-card` contradice la Flat-At-Rest Rule y `--accent-pink` no pertenece a la paleta. Un token disponible invita a usarlo.
3. **Instrument Readout Rule** (`about.astro`): cifras en el texto de XENVIO en JetBrains Mono (clase `.num`) y valores de métricas a 2rem (Data).
4. **Tipografía** (`about.astro`): encabezados de sección a 1.2rem; etiquetas de métricas en mayúsculas con tracking 0.1em.
5. **Caps Name Rule** (`about.astro`): tracking de 0.05em en los nombres de módulo y `alt="NOVACREST"`.

## Pendientes (no corregidos, con motivo)

- **Cifras en Inter en `xenvio.astro` y `ai.astro`:** el texto se pasa como string a `ProductPage.astro`, que lo pinta como texto plano. Corregirlo exige cambiar `ProductPage.astro`, que ya modifican los PRs #1 y #7. Se deja para después de que se integren, para no generar conflictos.
- **Datos sin fuente en `omnio.astro` y `core.astro`:** contradicen `PRODUCT.md`. Esos archivos están en PRs de compañeros; se reporta aquí para que lo vean.
- **Console Ink Muted en texto legible:** deuda conocida en `DESIGN.md`. Necesita una decisión del equipo, porque la propia spec de Hero Metrics usa ese color.

## Aprendizajes

- El agente encontró rápido las violaciones mecánicas (tamaños, tipografía, tokens), pero **la decisión de qué corregir fue humana**: se descartaron cambios en archivos de otros PRs y la deuda que `DESIGN.md` ya reconoce.
- Leer los PRs de los compañeros antes de corregir mostró que el foco visible era un problema de todo el sitio, no de un componente.
- La regla más valiosa no fue de diseño sino de contenido: el agente detectó cifras que **no tienen fuente** (`99.99%`, `100%`). Es el tipo de dato que una IA inventa y que `PRODUCT.md` prohíbe.
