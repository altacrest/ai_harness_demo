# Log de trabajo — Matias Goyzueta

## Tarea asignada
- **Número:** 4.1
- **Título:** Critique: que el agente audite tu trabajo
- **Nivel:** ⚡ Nivel 4 — Software Factory

## Decisiones tomadas
- **Dos revisiones independientes, en sub-agentes de solo lectura:** una de diseño (heurísticas de Nielsen, reglas de `DESIGN.md` y `PRODUCT.md`) y otra con el detector determinista `impeccable detect`. Así el hallazgo de diseño no dependía del detector, que no reconoce contraste ni reglas que necesitan la página renderizada.
- **Componente elegido:** `ProductCard.astro` como primera revisión y, después, `core.astro` con `ProductPage.astro`. Se revisó la plantilla porque `ProductPage.astro` la usan las seis páginas de módulo y el hallazgo afectaba a todas.
- **Cifra eliminada en vez de ajustada:** "100% de eventos facturables capturados automáticamente" se reescribió como afirmación cualitativa, porque `PRODUCT.md` solo permite métricas confirmadas. Inventar una cifra más realista habría sido el mismo error.
- **Campo `note` opcional en `ProductPage`:** la relación entre módulos (OMNIO como canal de integración de CORE, XENVIO como generador de etiquetas) la confirmó el dueño del proyecto. EDGE queda sin nota hasta tener ese dato. El campo es opcional para que las otras páginas no cambien.
- **Descartes explícitos:** la franja de conexiones entre módulos y el cambio de copy en los takeaways quedaron como propuesta, porque son decisiones de producto y de contenido, no de código.
- **Font sizes fuera de escala no tocados:** `0.75rem`, `0.8rem` y `1rem` no están definidos en `DESIGN.md`. Decidir si son intencionales es una decisión de diseño.

## Archivos modificados
- `src/components/ProductCard.astro` — contraste de tags, foco por teclado (`:focus-visible`), badge a 0.7rem, transiciones explícitas y `prefers-reduced-motion`.
- `src/components/ProductPage.astro` — contraste del enlace "volver" y números de concepto, foco por teclado en enlaces, hover eliminado en `.concept-card` y campo `note` opcional.
- `src/pages/core.astro` — cifra inventada reescrita y notas de relación para OMNIO y XENVIO.
- `HARNESS-LOG.md` — registro completo de hallazgos, decisiones y motivos (en el PR de código).

## Aprendizajes
- **El detector no basta.** En `.astro` el escaneo es por regex: no ve contraste ni tamaño de texto en la página renderizada. Un "0 anti-patterns" no significa que el componente esté limpio.
- **Un componente compartido amplifica cada corrección.** Cambiar `ProductPage.astro` afecta a seis páginas. Conviene separar lo que se cambia en la página de lo que pide una decisión.
- **El foco por teclado es el hallazgo más fácil de olvidar.** Un componente que solo reacciona al hover parece correcto hasta que se navega con Tab.
- **Algunas reglas del detector contradicen la documentación.** Los tamaños 1.1rem y 1.2rem aparecen en `DESIGN.md`, pero el detector los marca fuera de escala. Hay que decidir cuál de las dos fuentes manda.

## Qué haría diferente
- Pedir el screenshot o la verificación visual antes de cerrar la revisión, no después. Esta tarea quedó con la verificación visual pendiente en el registro.
- Correr el detector sobre la página renderizada (dev server) desde el inicio, no solo sobre los archivos `.astro`.

## Screenshots
- Pendientes de adjuntar en el PR de código: tarjetas en el dashboard, foco por teclado en una tarjeta, sección "Módulos Relacionados" en `/core`.

## Referencia a PR
- PR de código: pendiente, `altacrest/ai_harness_demo` → `main` (título `[Tarea 4.1] Critique con impeccable: correcciones en ProductCard y ProductPage`)
