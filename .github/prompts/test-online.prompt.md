---
description: Examen práctico del harness (10 minutos)
---

# Examen práctico del harness

Conduce el examen en este chat, un paso por turno. Regla para este mensaje y para **cada** mensaje siguiente de la persona hasta que el examen esté cerrado:

1. Ejecuta `node exam/paso.mjs` y pásale por la entrada estándar el mensaje **literal** de la persona (el primero es `test-online`), sin corregirlo ni completarlo:

```bash
node exam/paso.mjs <<'MENSAJE'
test-online
MENSAJE
```

2. Muestra la salida tal cual y **detente**. Espera a que la persona escriba. Única excepción: si la salida empieza con `Fase de cambio`, no la muestres; haz lo que la persona pidió en ese mensaje y detente.

Ejecuta el script una sola vez por mensaje. Nunca escribas tú el prompt, la letra o el porqué, ni des pistas. Una pregunta como "cómo empiezo" también se pasa literal: no avanza el examen.
