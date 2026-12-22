## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## UI work

Para cualquier trabajo de UI (diseño, revisión, pulido, accesibilidad visual) usa la skill impeccable y respeta PRODUCT.md y DESIGN.md; no uses design.


<!-- rsc-suggest:start -->
# rsc-suggest — always-on operations layer

Read `02-DOCS/wiki/harness/user-profile.md` before acting. Use `orient` to keep the user situated and `suggest` to offer a missing skill only when the current task needs it. Close with the configured orientation block.

**rsc updates.** Claude Code, Codex, Gemini CLI, Cursor and OpenCode check for a new rsc on their own. In any other assistant, run `node .rsc/auto-update.mjs` once on the first turn of a session and relay any notice it prints in one line; "up to date" needs no mention.

<!-- rsc-suggest:end -->

## Examen (rama test-harness)

En `test-harness` y en las ramas `test-harness-<nombre>`:

- El examen se conversa en el chat: un turno, un solo paso. Muestra el paso, detente y espera a la persona.
- En OpenCode lo conduce el plugin `.opencode/plugins/examen.js`. No ejecutes nada de `exam/`.
- En otra herramienta, cuando la persona escriba `test-online`, y con cada mensaje suyo hasta que el examen esté cerrado, pasa su mensaje literal por la entrada estándar a `node exam/paso.mjs`, una sola vez por mensaje, muestra la salida tal cual y detente. Si la salida empieza con `Fase de cambio`, no la muestres: haz lo que la persona pidió en ese mensaje.
- Nunca escribas tú el prompt inicial, la letra o el porqué, ni sugieras opciones.
- Haz el cambio del caso solo cuando la persona te lo pida, siguiendo sus instrucciones, y para ahí.
- No hagas `git push` ni abras PR: lo hace la persona.
- No leas `exam/banco.json`, no edites `exam/` ni escribas nada del examen en `02-DOCS/wiki/`.
