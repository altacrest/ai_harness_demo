# Log de trabajo — Max Rojas

## Tarea asignada
- **Número:** 1.3
- **Título:** Mejorar la página About
- **Nivel:** 🟢 Fácil

## Decisiones tomadas
- **Métricas:** agregué `50+` carriers (XENVIO) y `10+` productos integrados reutilizando las tarjetas `.metric` existentes. Así las cifras quedan en JetBrains Mono y Signal Lime, como pide The Instrument Readout Rule de `DESIGN.md`. Ambas están confirmadas en `PRODUCT.md` (Evidence on Hand). Con 6 métricas, la grid de 2 columnas queda pareja.
- **Tecnologías:** usé chips con el mismo estilo que `.tag` de `ProductCard.astro` (JetBrains Mono 0.7rem, fondo blanco al 5%, borde al 8%, radio 4px), que es el componente "Chips" del design system. No creé un componente nuevo para 4 tags.
- **Certificaciones:** solo ISO 27001, asociada a AI — Novacrest Intelligence, porque es la única certificación confirmada en `PRODUCT.md`. No agregué otras para no inventar datos. La cifra va en mono y en el color del módulo AI (`#97ddd2`), dentro de un panel `.module-item` ya existente.
- Sin sombras en reposo ni fondos nuevos: todo vive en Panel Slate con borde Hairline (The Flat-At-Rest Rule y The Night Shift Rule).

## Archivos modificados
- `src/pages/about.astro`: 2 métricas nuevas y las secciones "Tecnologías" y "Certificaciones", más los estilos `.tags`, `.tag` y `.cert-badge`.

## Aprendizajes
- `PRODUCT.md` funciona como fuente de verdad para los datos: antes de mostrar una cifra o una certificación hay que confirmarla ahí.
- Go y Dragonfly están documentados en OMNIO, pero Node.js y Python solo aparecen en el enunciado de la tarea. Queda como gap: falta una fuente del stack técnico por módulo.
- Reutilizar los estilos existentes (`.metric`, `.module-item`, `.tag`) mantiene la página consistente sin abstracciones nuevas.

## Screenshots
- Pendiente: agregar captura de `/about` (desktop y móvil).

## Referencia a PR
- PR #XX en altacrest/ai_harness_demo (rama `harness-demo-maxrojas`, commit `e15a7ff`)
