# HARNESS-LOG — Tarea 4.1: Critique de `/omnio`

**Autora:** Noemi Vera· **Equipo:** OMNIO · **Branch:** `harness-demo-noemi` · **Fecha:** 2026-12-02

## 1. Configuración del harness

- Leí `CLAUDE.md`, `AGENTS.md` y `.rsc.json` (harness RSC 4.2.1, 33 skills; instalado con `npx @ericrisco/rsc@4.2.1 sync`).
- Agente: Claude Code. Skill usada: `impeccable critique` (regla de `CLAUDE.md`: todo trabajo de UI pasa por impeccable y respeta `PRODUCT.md` y `DESIGN.md`).

## 2. Qué se auditó

`src/pages/omnio.astro`, que renderiza el componente compartido `src/components/ProductPage.astro`
(el mismo componente que usan las 6 páginas de módulo).

La critique corrió con **dos agentes aislados**, para que uno no sesgara al otro:

| Agente | Rol | Resultado |
|---|---|---|
| A — Revisión de diseño | Heurísticas de Nielsen, jerarquía, accesibilidad, reglas de `DESIGN.md`, personas | 17/28 (61%), "Acceptable" |
| B — Detector automático | `impeccable detect` sobre el código y sobre la página a 1440px y 390px | 8 avisos en código, 9 en desktop, 13 en móvil |

Snapshot del informe: `.impeccable/critique/2026-12-02T13-21-03Z__src-pages-omnio-astro.md`.

## 3. Hallazgos

| Prioridad | Hallazgo | Ubicación |
|---|---|---|
| P1 | Logo y enlace "← Dashboard" en la misma línea, desalineados | `ProductPage.astro` (`.back-link`, `.page-logo`) |
| P1 | Cifras no verificadas: "99.99% de uptime SLA garantizado" y "zero-error" (no están en `PRODUCT.md`) | `omnio.astro` |
| P1 | Módulos relacionados como pills sin explicar la relación con OMNIO | `ProductPage.astro` |
| P2 | "Conclusiones" repite los conceptos; cards con hover sin ser clicables | `omnio.astro`, `ProductPage.astro` |
| P2 | Accesibilidad: contraste de "01–05" (2.3:1), sin `:focus-visible`, `alt` del logo duplica el H1, SVG decorativos expuestos al lector de pantalla, back link en `--text-muted` (3.5:1) | `ProductPage.astro` |

## 4. Correcciones aplicadas (6)

Decisión de alcance: **solo afectar OMNIO**. `ProductPage.astro` es compartido, así que añadí un prop opcional
`accessible` (por defecto `false`). Solo `omnio.astro` lo activa; los otros 5 módulos renderizan igual que antes.

| # | Corrección | Antes | Después |
|---|---|---|---|
| 1 | Contraste de los números "01–05" | `opacity: 0.4` → 2.3:1 | Acento OMNIO completo → ~8:1 (pasa AA) |
| 2 | Foco visible por teclado | Sin estilos `:focus-visible` en todo `src/` | Contorno de 2px con el color del módulo en los enlaces de la página |
| 3 | `alt` del logo | `alt="OMNIO — OmniOrders"`, leído dos veces con el H1 | `alt=""` (decorativo: el H1 ya nombra el módulo) |
| 4 | Elementos decorativos | Flecha, checks y puntos de color expuestos al lector de pantalla | `aria-hidden="true"` en los 9 elementos decorativos |
| 5 | Header desalineado (P1) | El logo flotaba arriba a la derecha del enlace "← Dashboard" | El logo va en su propia línea, debajo del enlace y alineado a la izquierda (`display: block`) |
| 6 | Contraste del enlace "← Dashboard" | `--text-muted` → 3.5:1 (prohibido por `DESIGN.md` para texto legible) | `--text-secondary` → ~7:1 (pasa AA) |

**Verificación:**
- `npm run build` compila sin errores.
- El HTML de `/omnio` lleva `class="product-page accessible"`, `alt=""` y 9 `aria-hidden="true"`. El de `/core` no cambió.
- Al repetir `impeccable detect` en `/omnio`, ya no aparece el hallazgo `low-contrast` de `.concept-number`.
- Capturas con `impeccable shot` a 1440px y 390px: el header de `/omnio` queda alineado; `/core` mantiene el diseño anterior (sirve de "antes").

## 5. Hallazgos descartados o pendientes, y por qué

| Hallazgo | Decisión | Motivo |
|---|---|---|
| Cifras "99.99% SLA" y "zero-error" | Pendiente, requiere confirmación | Cambiar afirmaciones del producto necesita confirmación del equipo; `PRODUCT.md` solo confirma "99.97% de entregas a tiempo". |
| Módulos relacionados y "Conclusiones" redundante | Pendiente | Son cambios de contenido y estructura (`shape`/`distill`), más grandes que esta tarea. |
| Fuente Inter (`overused-font`) | Descartado | `DESIGN.md` elige Inter a propósito; es una decisión de marca, no un error. |
| Tamaños de letra fuera de la rampa | Descartado (mayoría) | Falsos positivos: `DESIGN.md` documenta 1.2rem y 1.05–1.1rem en su texto. |
| Radio de 3px del scrollbar | Descartado | Es chrome del navegador, no un componente. |
| Etiquetas "01–05" (`numbered-section-labels`) | Descartado por ahora | Numeran conceptos de una lista; quitarlas es una decisión de diseño compartida por los 6 módulos. |
| Palabras sueltas al final de línea (`straggler`) | Descartado | Impacto mínimo; posible mejora futura con `text-wrap: pretty`. |

## 6. Aprendizajes

- Separar el revisor de diseño del detector automático da dos miradas distintas: el detector encontró el contraste exacto; el revisor encontró problemas que ninguna regla mide (cifras sin fuente, falta de contexto del ecosistema).
- No todo lo que marca el detector es un error: hay que contrastarlo con `DESIGN.md` antes de corregir.
- Un componente compartido obliga a decidir el alcance antes de editar; un prop opcional permite mejorar un módulo sin tocar los demás.
