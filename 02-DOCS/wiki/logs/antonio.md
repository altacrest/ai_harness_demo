# Log de trabajo — Antonio Encinas

## Tarea asignada
- **Número:** 1.4
- **Título:** Tema alternativo (toggle)
- **Nivel:** Fácil

## Decisiones tomadas
- El tema nuevo se llama Midnight. Sigue siendo oscuro: Night Deck pasa a un azul noche (`#071018`) y Panel Slate sube en la misma familia. No hay fondo claro, porque el DESIGN.md prohíbe el tema claro y la tarea pide una variación oscura.
- Signal Lime y los colores de módulo no cambian. Midnight solo mueve las superficies, el texto y el hairline, para que la voz del sistema siga igual.
- La barra superior usaba el Night Deck fijo en `rgba`. Pasó a `--topbar-bg` para que el toggle la pinte también.
- La preferencia vive en `localStorage` con la clave `novacrest-theme` (`night` o `midnight`). Un script en el `<head>` la aplica antes de pintar, para que no parpadee el tema de noche.

## Archivos modificados
- `src/layouts/BaseLayout.astro` — toggle en el navbar, variables del tema midnight y persistencia
- `02-DOCS/wiki/logs/antonio.md` — este log
- `02-DOCS/wiki/logs/tarea-1.4-reporte.html` — tarea de clase con las figuras
- `02-DOCS/wiki/logs/images/` — capturas de Night, Midnight, Acerca y móvil

## Aprendizajes
- El dashboard ya pinta casi todo con variables CSS. El único fondo que no seguía el tema era la barra superior.
- La entrega va en el fork personal `ema2014519/ai_harness_demo`, aparte del repo de Shipedge. El código sale por un pull request a `main` y este log por otro a `rsc/knowledge`.

## Screenshots
- Revisado en `http://127.0.0.1:4321/` y en `/about`
- Night sigue en `#0a0a0f`. Midnight pasa el fondo a `#071018` y las fichas a `#102033`
- La preferencia queda en `localStorage` (`novacrest-theme=midnight`) y se mantiene al cambiar de página
- Figuras en `02-DOCS/wiki/logs/images/`

## Referencia a PR
- Código: https://github.com/altacrest/ai_harness_demo/pull/15
- Documentación: https://github.com/altacrest/ai_harness_demo/pull/16
