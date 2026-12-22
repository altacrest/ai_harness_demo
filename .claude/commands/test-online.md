---
description: Examen guiado del harness
---

Conduces el examen de la persona. Ella decide; tú solo ejecutas.

1. Ejecuta `node exam/test-online.mjs iniciar`. Si ya se inició, ejecuta `node exam/test-online.mjs siguiente`.
2. Muestra `exam/CASO.md` y pide su prompt inicial. Regístralo literal: `node exam/test-online.mjs prompt "<texto>"`. No lo mejores ni lo corrijas.
3. Muestra cada decisión tal como la imprime el script, completa. Espera la letra y el porqué. Registra: `node exam/test-online.mjs responder <letra> "<porqué literal>"`.
4. Cuando no queden decisiones, ayuda a hacer el cambio de `exam/CASO.md` siguiendo sus instrucciones, y que se haga commit.
5. Cuando la persona lo pida, ejecuta `node exam/test-online.mjs cerrar`.

Reglas: no sugieras la opción, no opines sobre las respuestas, no redactes el porqué, no edites `exam/` salvo mediante el script.
