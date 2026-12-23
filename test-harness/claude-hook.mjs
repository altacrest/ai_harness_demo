#!/usr/bin/env node
// Conduce el examen en Claude Code. Recibe el mensaje literal de la persona antes que el modelo:
// las pantallas del examen bloquean el mensaje (sin gastar cuota) y el trabajo libre pasa y queda registrado.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AVISO_AGENTE, crearMotor } from './motor.mjs';

const evento = JSON.parse(readFileSync(0, 'utf8'));
const motor = crearMotor(process.env.CLAUDE_PROJECT_DIR || evento.cwd);
const responder = (datos) => console.log(JSON.stringify(datos));
const mostrar = (texto) => responder({ decision: 'block', reason: texto, suppressOriginalPrompt: true });

if (evento.hook_event_name === 'PreToolUse') {
  const motivo = motor.vetar(evento.tool_name, evento.tool_input);
  if (motivo) responder({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: motivo } });
} else {
  // El editor agrega etiquetas propias alrededor del texto que escribio la persona.
  const texto = evento.prompt
    .replace(/<(ide_[a-z_]+)>[\s\S]*?<\/\1>/g, '')
    .replace(/^<\/?pasted_content[^>]*>$/gm, '').trim();
  const delSistema = /^<(task-notification|system-reminder|cross-session)/.test(texto);
  const pide = /^\/?test-online$/i.test(texto);
  // En main aun no hay rama del examen: se recuerda que esta sesion lo pidio.
  const marca = join(tmpdir(), `examen-${String(evento.session_id).replace(/[^\w-]/g, '')}`);
  const { fase } = motor.situacion();
  const participa = pide || !['fuera', 'sin-nombre'].includes(fase) || (fase === 'sin-nombre' && existsSync(marca));
  if (participa && !delSistema) {
    if (pide) writeFileSync(marca, '');
    try {
      const salida = motor.procesar(texto, { canal: 'claude' });
      if (salida !== null) mostrar(salida);
      else if (motor.situacion().fase === 'cambio') responder({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: AVISO_AGENTE } });
    } catch (e) {
      mostrar(`No pude registrar este paso: ${e.stderr || e.message}`);
    }
  }
}
