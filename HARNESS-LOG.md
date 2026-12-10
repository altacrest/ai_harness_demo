# HARNESS-LOG — Tarea 4.1: Critique de `/ion`

**Autor:** Mijael Rojas · **Equipo:** ION (iond.ai) · **Branch:** `harness-demo-mijael` · **Fecha:** 2026-12-10

## 1. Configuración del harness

- Leí `CLAUDE.md`, `AGENTS.md` y `.rsc.json` (harness RSC 4.2.1, 33 skills, `impeccable` como ownSkill).
- Agente: mi agente de IA. Skill usada: `impeccable critique` (regla de `CLAUDE.md`: todo trabajo de UI pasa por impeccable y respeta `PRODUCT.md` y `DESIGN.md`).
- Seguí `.claude/skills/impeccable/reference/critique.md` y la rúbrica `critique-rubric.md`.

## 2. Qué se auditó

`src/pages/ion.astro`, que renderiza el componente compartido `src/components/ProductPage.astro`
(el mismo que usan las 6 páginas de módulo), dentro de `src/layouts/BaseLayout.astro`.

La critique corrió con **dos agentes aislados**, uno después del otro y sin ver el resultado del otro:

| Agente | Rol | Resultado |
|---|---|---|
| A — Revisión de diseño | Heurísticas de Nielsen, carga cognitiva, personas, reglas de `DESIGN.md` y `PRODUCT.md` | 18/32 (56 %), "Acceptable". Heurísticas 7 y 9 como n/a (página de lectura, sin tareas ni errores posibles). |
| B — Evidencia técnica | Mediciones en el navegador a 1440px y 390px: contraste WCAG, foco de teclado, semántica, colisiones de layout, áreas táctiles, escaneo estático | 6 fallos de contraste en `main`, 0 estilos `:focus-visible`, 6 SVG decorativos expuestos, 1 colisión de texto en móvil |

**Nota sobre el detector:** el lanzador `impeccable` descarga un binario la primera vez que se usa. En mi sesión
la descarga quedó bloqueada por permisos, así que `impeccable detect` y el snapshot en `.impeccable/critique/`
no corrieron. El agente B reemplazó el detector con mediciones propias en el navegador (mismas reglas: contraste,
foco, semántica, layout).

## 3. Hallazgos

| Prioridad | Hallazgo | Quién lo vio | Ubicación |
|---|---|---|---|
| P1 | Afirmaciones absolutas sin respaldo en "Evidence on Hand": "Zero deuda técnica", "corre forever sin mantenimiento", "sin esfuerzo y siempre activa" | A | `ion.astro` |
| P1 | Logo en la misma línea que "← Dashboard", desalineado (borde con borde, 0px de separación) | A + B | `ProductPage.astro` (`.back-link`, `.page-logo`) |
| P1 | La página no muestra qué conecta ION, que es justo lo que hace el producto (principio 2 de `PRODUCT.md`) | A | `ion.astro` |
| P2 | Números "01–05" a 2.20:1 (acento al 40 %) | A + B | `.concept-number` |
| P2 | "← Dashboard" a 3.55:1 (`--text-muted`) | A + B | `.back-link` |
| P2 | En 390px el título de la ficha 05 choca 7.1px con su número | A + B | `.concept-card h3` |
| P2 | Sin `:focus-visible` en todo `src/`: solo el anillo por defecto del navegador | A + B | global |
| P2 | Meta description genérica ("Plataforma de aprendizaje sobre harnesses…") | A + B | `BaseLayout.astro` (default) |
| P2 | "Conclusiones" repite los conceptos casi palabra por palabra | A | `ion.astro` |
| P2 | `alt` del logo igual al H1 (se anuncia dos veces) y 6 SVG decorativos sin `aria-hidden` | A + B | `ProductPage.astro` |

## 4. Correcciones aplicadas (8)

Decisión de alcance: **solo afectar ION y no tocar `ProductPage.astro`**. El componente es compartido por los 6
módulos y el PR #1 (equipo OMNIO) ya lo modifica. Todas las correcciones viven en `src/pages/ion.astro`: el
contenido y estilos limitados a `.ion-page`. Así ningún otro módulo cambia y no hay conflicto con el PR #1.

| # | Corrección | Antes | Después |
|---|---|---|---|
| 1 | Afirmaciones sin respaldo (P1) | "Zero deuda técnica", "corre forever sin mantenimiento", "sin esfuerzo y siempre activa", "se adaptan a cambios" | Descripciones del mecanismo, sin promesas absolutas; eslóganes en inglés traducidos ("se construye una vez y se invoca desde cualquier sistema") |
| 2 | Sección "Qué conecta ION" (P1) | Las relaciones solo eran 3 píldoras al final | Bloque bajo la cabecera con 3 grupos: *Conecta* (ERPs legacy, maquinaria de warehouse, cloud, agentes de IA), *Se activa con* (eventos, webhooks, triggers) y *Genera* (conectores, PDFs, widgets). Todo sale del contenido que ya tenía la página. |
| 3 | Logo desalineado (P1) | Al lado de "← Dashboard" | En su propia línea, debajo (`display: block`) |
| 4 | Contraste de "01–05" | 2.20:1 | 7.2:1 (acento completo) |
| 5 | Contraste de "← Dashboard" | 3.55:1 | 7.02:1 (`--text-secondary`) |
| 6 | Colisión título/número en móvil | 7.1px de solape en la ficha 05 | 0 colisiones (`padding-right` en el h3) |
| 7 | Foco de teclado | Anillo por defecto del navegador | Contorno de 2px en el color de ION en los enlaces de la página |
| 8 | Meta description y "Conclusiones" | Descripción genérica; 5 conclusiones que repetían los conceptos | Descripción propia de ION; 4 conclusiones que resumen cómo encajan las piezas (ionFlow diseña, ionMind genera, iond ejecuta) |

**Verificación (390px y 1440px):**
- `npm run build` compila sin errores.
- Mediciones después: número 7.2:1, back link 7.02:1, logo debajo del enlace, 0 colisiones en las 5 fichas, sin desborde horizontal.
- `/core` sin cambios: back link en `rgb(107,104,96)`, números al 40 %, logo `inline`, sin la sección nueva.

## 5. Hallazgos descartados o pendientes, y por qué

| Hallazgo | Decisión | Motivo |
|---|---|---|
| `alt` del logo duplicado y SVG sin `aria-hidden` | Pendiente | Requiere cambiar el marcado de `ProductPage.astro`, compartido por los 6 módulos. El PR #1 ya lo resuelve con la prop `accessible`; cuando se mergee, `/ion` puede activarla. |
| Color del logo (verde/teal) frente al acento lavanda | Pendiente, decisión de marca | Cambiar el acento de ION o el logo es una decisión del equipo, no de una critique. |
| Footer y enlaces del navbar a 3.55:1 | Descartado aquí | `DESIGN.md` lo documenta como deuda conocida de `--text-muted` y afecta a todo el sitio; no es de ION. |
| Áreas táctiles menores a 44px | Descartado | 44x44 es el nivel AAA. El mínimo AA (24x24) se cumple, salvo enlaces de texto que entran en la excepción de espaciado. |
| Navegación sin estado activo | Pendiente | Es del layout global (`BaseLayout.astro`), fuera del alcance de `/ion`. |
| Ficha propia para ionCLI | Pendiente, requiere fuente | El repo no describe qué hace ionCLI; agregarla sería inventar contenido. |
| Colores de módulo escritos como hex | Descartado | Coinciden exactamente con los tokens de `DESIGN.md`; es así en las 6 páginas. |

## 6. Aprendizajes

- Los dos agentes coincidieron en lo medible (contraste, colisión, logo), pero solo la revisión de diseño encontró
  lo que más pesa para un partner: promesas sin respaldo y que la página no explique qué conecta ION.
- Correr los agentes uno después del otro evitó que pelearan por el mismo navegador sin romper el aislamiento.
- Con un componente compartido conviene decidir el alcance antes de editar: el `<slot>` de `ProductPage` y los
  estilos con `:global` limitados a `.ion-page` permitieron mejorar ION sin tocar a los demás.
