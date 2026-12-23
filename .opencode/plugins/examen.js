// Conduce el examen en el chat. Solo registra texto escrito por la persona; el agente no puede registrar ni avanzar.
import { AVISO_AGENTE, crearMotor } from '../../test-harness/motor.mjs';

export default {
  id: 'examen-harness',
  async setup(ctx) {
    const motor = crearMotor(ctx.location.directory);
    const pendiente = new Map(); // sesion: texto que toca mostrar
    // Sesiones que escribieron test-online antes de tener rama. Se guarda para sobrevivir a un reinicio.
    const marca = (sessionID) => `examen:${sessionID}`;
    const enExamen = async (sessionID) => Boolean(await ctx.storage.get(marca(sessionID)));
    const vistos = new Map(); // mensaje ya procesado: texto

    const bloqueada = async (sessionID) => motor.agenteEnPausa()
      || (motor.situacion().fase === 'sin-nombre' && await enExamen(sessionID));

    await ctx.session.hook('prompt', async (event) => {
      const { sessionID, messageID } = event;
      if ((await ctx.session.get({ sessionID })).parentID) return;
      if (vistos.has(messageID)) return;
      const texto = event.prompt.text ?? '';
      if (/^\/?test-online$/i.test(texto.trim())) await ctx.storage.set(marca(sessionID), true);
      const { fase } = motor.situacion();
      if (['fuera', 'sin-nombre'].includes(fase) && !(await enExamen(sessionID))) return;
      let salida;
      try {
        salida = motor.procesar(texto, { canal: 'opencode' });
      } catch (e) {
        salida = `No pude registrar este paso: ${e.stderr || e.message}`;
      }
      vistos.set(messageID, salida);
      if (salida === null) pendiente.delete(sessionID);
      else pendiente.set(sessionID, salida);
    });

    await ctx.session.hook('context', async (event) => {
      let texto = pendiente.get(event.sessionID);
      if (texto === undefined && await bloqueada(event.sessionID)) texto = motor.mostrar();
      if (texto !== undefined) {
        for (const nombre of Object.keys(event.tools)) delete event.tools[nombre];
        event.system.splice(0, event.system.length, {
          type: 'text',
          text: 'Eres la pantalla de un examen. Copia exactamente el texto que esta entre <pantalla> y </pantalla>, con su formato Markdown y sin las etiquetas. No respondas las preguntas, no opines, no agregues ni quites nada.',
        });
        const ultimo = [...event.messages].reverse().find((m) => m.role === 'user');
        ultimo.content = [{ type: 'text', text: `<pantalla>\n${texto}\n</pantalla>` }];
        event.messages.splice(0, event.messages.length, ultimo);
        return;
      }
      if (motor.situacion().fase === 'cambio') {
        event.system.push({
          type: 'text',
          text: AVISO_AGENTE,
        });
      }
    });

    await ctx.tool.hook('execute.before', async (event) => {
      if (pendiente.has(event.sessionID) || await bloqueada(event.sessionID)) throw new Error('Durante este paso del examen el agente no usa herramientas.');
      const motivo = motor.vetar(event.tool, event.input);
      if (motivo) throw new Error(motivo);
    });
  },
};
