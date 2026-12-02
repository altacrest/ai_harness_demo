# Log de trabajo — Noemi Vera

## Tarea asignada
- **Número:** 4.1
- **Título:** Critique: que el agente audite tu trabajo
- **Nivel:** ⚡ Software Factory
- **Equipo:** OMNIO, así que la tarea se aplicó a la página `/omnio`

## Decisiones tomadas
- **Auditar `/omnio` y no un componente suelto.** Somos el equipo OMNIO. La página usa `ProductPage.astro`, así que la critique cubrió la página completa y el componente.
- **Critique con dos agentes aislados.** Un agente hizo la revisión de diseño (heurísticas de Nielsen, reglas de `DESIGN.md`, personas) y otro corrió el detector automático (`impeccable detect`) a 1440px y 390px. Los separé para que el resultado de uno no influyera en el otro.
- **Solo afectar OMNIO.** `ProductPage.astro` lo comparten los 6 módulos. En lugar de cambiarlos todos, añadí una prop opcional `accessible` (por defecto `false`) que solo activa `omnio.astro`. Así ningún otro módulo cambia sin que su equipo lo decida.
- **Empezar por accesibilidad y el header.** Elegí accesibilidad porque son correcciones objetivas, medibles con WCAG. Después añadí el arreglo del header porque era el único hallazgo P1 visible en un antes/después.
- **No tocar las cifras "99.99% SLA" y "zero-error".** No están confirmadas en `PRODUCT.md`, y TASKS.md prohíbe inventar métricas. Cambiar afirmaciones del producto necesita confirmación del equipo, así que las dejé documentadas como pendientes.
- **Descartar falsos positivos del detector.** El detector marcó tamaños de letra y la fuente Inter. `DESIGN.md` documenta esos valores a propósito, así que no los cambié.

## Archivos modificados
- `src/components/ProductPage.astro`: prop `accessible` y estilos de las 6 correcciones (contraste de los números, foco visible, `alt` del logo, `aria-hidden` en SVG decorativos, header alineado y contraste del enlace "← Dashboard").
- `src/pages/omnio.astro`: activa `accessible`.
- `HARNESS-LOG.md` (nuevo): hallazgos de la critique, correcciones aplicadas, descartes y motivos.

## Aprendizajes
- Un agente revisor y un detector automático ven cosas distintas. El detector midió el contraste exacto; el revisor encontró problemas que ninguna regla mide, como cifras sin fuente o la falta de contexto del ecosistema.
- No todo lo que marca el detector es un error. Antes de corregir hay que contrastarlo con `DESIGN.md`.
- Con un componente compartido, el alcance se decide antes de editar.
- El harness sincroniza la wiki solo: lo que se escribe en `02-DOCS/wiki/` se sube a `rsc/knowledge` sin pedir confirmación. Conviene saberlo antes de crear documentos ahí.
- **Lo que más me costó:**
  - **Entender de dónde venían los cambios.** Hice `git pull` como pedía el mensaje del equipo y no apareció `TASKS.md`. Mi repo local apuntaba a mi fork (`origin`), y la actualización estaba en el repo del equipo (`upstream`). Hasta entender esa diferencia, parecía que no había nada nuevo.
  - **Saber qué se pedía exactamente.** El mensaje del equipo y `TASKS.md` daban formatos de branch distintos (`harness-demo-(tu-nombre)` y `feat/tarea-X.Y-tunombre`), y la tarea no decía qué le tocaba al equipo OMNIO. Tuve que confirmarlo antes de empezar; luego Yecid unificó el formato en `TASKS.md`.
  - **Ver los cambios de accesibilidad.** Las primeras 4 correcciones (`alt`, `aria-hidden`, foco, contraste) mejoran la página para quien usa lector de pantalla o teclado, pero a simple vista casi no se notan. Al revisar la página pensé que no había cambiado nada.
  - **La sincronización automática de la wiki.** En el Graph de Git vi commits `docs(auto)` subidos a mi fork sin haberlos hecho yo, y creí que se había subido todo mi trabajo. Al revisarlo vi que el harness solo sube lo que está en `02-DOCS/wiki/` a `rsc/knowledge`, y que mi código seguía solo en local.
- **Lo que haría diferente:**
  - Al empezar, configuraría y revisaría los remotos (`origin` y `upstream`) y haría `git pull upstream main`, para trabajar desde el principio con la versión del equipo.
  - Leería `TASKS.md` completo, incluido el formato de entrega de los 2 PRs, y resolvería las dudas de alcance con el responsable antes de tocar código.
  - Sacaría las capturas del "antes" **antes** de modificar nada, para tener una comparación exacta de la misma página.
  - Elegiría desde el principio una mezcla de correcciones visibles (como el header) e invisibles (accesibilidad), para que la mejora se pueda demostrar en el PR.
  - Leería cómo funciona la sincronización del harness (`rsc knowledge-sync`) antes de crear archivos en `02-DOCS/wiki/`, para saber qué se sube solo y cuándo.

## Screenshots
- `/omnio` después, en escritorio: el enlace "← Dashboard" arriba y legible, y el logo alineado debajo.
- `/omnio` después, en móvil (390px): el mismo header alineado.
- Antes: el logo flotaba arriba a la derecha del enlace "← Dashboard", en gris tenue. Se ve en `/core`, que conserva el header original.
- Las capturas están adjuntas en el PR #1.

## Referencia a PR
- PR #1 en altacrest/ai_harness_demo: https://github.com/altacrest/ai_harness_demo/pull/1
