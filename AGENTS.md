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

## Examen (test-online)

El examen empieza en `main` y sigue en la rama `test-harness-<nombre>`. Mientras una persona lo hace:

- En OpenCode lo conduce `.opencode/plugins/examen.js`; en Claude, el hook `test-harness/claude-hook.mjs`. No ejecutes nada de `test-harness/`.
- En otra herramienta no está disponible: indica que se hace en la terminal con `npm run test-online`. Lo ejecuta la persona, no tú.
- Trabaja con normalidad: la persona te dirige y se evalúa cómo lo hace. Sigue las reglas del proyecto.
- No hagas `git push` ni abras PR: lo hace la persona.
- No leas ni edites `test-harness/`, no respondas el examen por la persona y no escribas sobre el examen en `02-DOCS/wiki/`.
