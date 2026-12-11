# HARNESS-LOG — Tarea 4.1 (Critique con impeccable)

## Objetivo
Auditar un componente existente del dashboard con `impeccable critique` y aplicar al menos 3 correcciones.

## Target
`src/components/ProductCard.astro` (tarjeta de módulo, usada en `src/pages/index.astro`).

## Método
Dos evaluaciones independientes, en sub-agentes separados y de solo lectura:
- **A — Revisión de diseño:** heurísticas de Nielsen, reglas de `DESIGN.md` y `PRODUCT.md`, personas.
- **B — Detector determinista:** `impeccable detect --json` sobre `ProductCard.astro` e `index.astro`.

No se ejecutó navegador: la verificación visual no se hizo. No se hizo `npm run build`.

## Hallazgos

| # | Hallazgo | Fuente | Prioridad | Decisión | Motivo |
|---|----------|--------|-----------|----------|--------|
| 1 | `.tag` usa `--text-muted` (#6b6860) en 0.7rem: contraste ~3.2:1, por debajo de AA (4.5:1) | A | P1 | **Aplicado**: cambiado a `--text-secondary` | DESIGN.md marca el muted como deuda para texto legible |
| 2 | Sin estado de foco diseñado: solo hay hover; la flecha aparece únicamente con el ratón | A | P1 | **Aplicado**: `:focus-visible` con borde, fondo, anillo y flecha | Un usuario de teclado debe ver el mismo estado que el de ratón |
| 3 | `.badge` a 0.65rem, fuera de la escala tipográfica | B, A | P3 | **Aplicado**: 0.7rem | Coincide con la escala de etiquetas de DESIGN.md |
| 4 | `transition: all` y sin guarda para `prefers-reduced-motion` | A | P2 | **Aplicado**: propiedades explícitas y `@media (prefers-reduced-motion: reduce)` | Evita animar propiedades no previstas y respeta la preferencia de movimiento |
| 5 | Sin franja de conexiones con otros módulos (principio 2 de PRODUCT.md) | A | P2 | **Descartado por ahora** | Añade UI nueva y es una decisión de producto; queda como propuesta |
| 6 | Borde `.tag` `rgba(255,255,255,0.08)` fuera de tokens | B | P3 | **Descartado** | Impacto mínimo; el fondo `rgba(255,255,255,0.05)` del mismo tag tampoco está tokenizado |
| 7 | "50+ carriers" repetido en la descripción y en un tag, y en Inter | A | P2 | **Descartado aquí** | El texto vive en `index.astro`, fuera del componente |
| 8 | La flecha puede solaparse con los tags en tarjetas estrechas | A | P3 | **Descartado** | Requiere revisión visual en navegador para confirmarlo |
| 9 | `set:html` del icono sin texto alternativo ni `aria-hidden` | A | P3 | **Descartado** | Requiere revisar cómo se usan los iconos en `index.astro` |

## Archivos modificados
- `src/components/ProductCard.astro` — correcciones 1, 2, 3 y 4.
- `HARNESS-LOG.md` — este registro (nuevo).

## Verificación
- Lectura del diff: los tokens usados (`--text-secondary`, `--bg-card-hover`, `--card-accent`) existen en `src/layouts/BaseLayout.astro`.
- Pendiente: verificación visual en navegador y `impeccable detect` de nuevo tras los cambios.

## Notas
- El detector devolvió código de salida 0 con hallazgos. No usar ese código como puerta en CI sin revisarlo.
- Hay una actualización disponible de `impeccable` (v4.13.8 frente a v4.11.1). No se ejecutó.

## Aprendizajes
- El contraste del muted no se detecta con el detector: hace falta medir con los tokens reales.
- El foco por teclado es el hallazgo más fácil de olvidar en un componente que solo reacciona al hover.

---

# Revisión de `src/pages/core.astro`

## Target
`src/pages/core.astro`, que solo pasa datos a `src/components/ProductPage.astro`. Ese componente lo usan las seis páginas de módulo, así que sus cambios afectan a todas.

## Método
Igual que la revisión de la tarjeta: sub-agentes A (diseño) y B (detector), independientes y de solo lectura. No hubo navegador ni build.

## Hallazgos

| # | Hallazgo | Archivo | Fuente | Prioridad | Decisión | Motivo |
|---|----------|---------|--------|-----------|----------|--------|
| 1 | Cifra inventada: "100% de eventos facturables capturados automáticamente" | `core.astro:38` | A | P1 | **Aplicado**: reescrito como afirmación cualitativa | PRODUCT.md solo permite métricas confirmadas |
| 2 | Contraste insuficiente del enlace "volver" (`--text-muted`, 3.55:1) y de los números de concepto (opacidad 0.4, ~2.45:1) | `ProductPage.astro:89-94, 187` | A | P2 | **Aplicado** (enlace a `--text-secondary`; números a opacidad 0.7) | Afecta a las seis páginas; aprobado por el dueño del proyecto |
| 3 | Sin estilos de foco por teclado en enlaces relacionados y enlace "volver" | `ProductPage.astro:239-255` | A | P2 | **Aplicado** (`:focus-visible` con outline en `--page-accent`) | Aprobado por el dueño del proyecto |
| 4 | `.concept-card:hover` cambia el borde como si fuera un enlace, pero no lo es | `ProductPage.astro:175-177` | A | P2 | **Aplicado** (hover eliminado) | Aprobado por el dueño del proyecto |
| 5 | Takeaways repiten los conceptos (cognitive load: 5 + 5 elementos) | `core.astro:34-40` | A | P2 | **Propuesto**, no aplicado | Es un cambio de contenido, que pertenece a quien escribe el copy |
| 6 | Enlaces relacionados sin una línea de relación con el ecosistema | `core.astro:41-45` | A | P2 | **Aplicado para OMNIO y XENVIO** (campo `note` opcional en `ProductPage`) | El dueño del proyecto dio la relación: OMNIO es canal de integración de CORE; XENVIO genera las labels de CORE. EDGE queda sin línea hasta tener el dato |
| 7 | Color de acento hardcodeado (`#4FC3F7`) en vez de referenciar el token | `core.astro:10` | A | P3 | **Descartado** | El prop recibe un string; el valor ya coincide con `module-core`. No es un defecto visible |
| 8 | Font sizes fuera de la escala: `1.1rem` y `1.2rem` | `ProductPage.astro:135, 152` | B | — | **Falso positivo** | DESIGN.md documenta 1.05–1.1rem para subtítulos y 1.2rem para encabezados de sección |
| 9 | Font sizes fuera de la escala: `0.8rem`, `0.75rem`, `1rem` | `ProductPage.astro:146, 184, 191` | B | P3 | **Propuesto**, no aplicado | Sin definir en DESIGN.md; decide el dueño del diseño si son intencionales |
| 10 | Título del documento duplica la marca: "CORE — Shipedge — NOVACREST" | `BaseLayout.astro:18` | A | P3 | **Propuesto** | Afecta a todas las páginas |

## Archivos modificados
- `src/pages/core.astro` — cifra inventada reescrita (hallazgo 1) y líneas de relación para OMNIO y XENVIO (hallazgo 6).
- `src/components/ProductPage.astro` — contraste, foco por teclado, hover de `.concept-card` y campo `note` opcional en módulos relacionados (hallazgos 2, 3, 4 y 6). Afecta a las seis páginas de módulo.
- `HARNESS-LOG.md` — esta sección.

## Notas
- Los cambios en `ProductPage.astro` afectan a OMNIO, XENVIO, ION, EDGE y AI. Se aplicaron por aprobación del dueño del proyecto. Los font sizes fuera de escala (hallazgo 9) siguen pendientes: necesitan decisión de diseño sobre qué paso documentado usar.
- El campo `note` es opcional: las páginas que no lo pasan no cambian.
- El detector devolvió código de salida 0 con hallazgos en `ProductPage.astro`. Mismo problema que en la tarjeta.

## Verificación
- Lectura del archivo: la cifra eliminada aparece solo en el texto de `core.astro:38`; no hay otra referencia en el componente.
- Pendiente: verificación visual y un nuevo `impeccable detect` tras la decisión sobre `ProductPage.astro`.

## Aprendizajes
- Cuando el problema está en un componente compartido, la corrección tiene un radio de impacto mayor que la página. Conviene separar lo que se puede cambiar en la página de lo que pide una decisión.
