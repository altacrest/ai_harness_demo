// Conduce el examen en el chat. Solo registra texto escrito por la persona; el agente no puede registrar ni avanzar.
import { crearMotor } from '../../exam/motor.mjs';

const VETADO = [
  [/\bgit\b[^\n;&|]*\bpush\b|\bgh\b|\bhub\b|\bgit\b[^\n;&|]*\bremote\b/i, 'El push y el PR los hace la persona.'],
  [/\bopencode\b/i, 'El agente no puede abrir otra sesion durante el examen.'],
  [/exam\/|\bexam\b|respuestas\/|\.opencode|02-DOCS/i, 'Los archivos del examen estan protegidos.'],
];
const ESCRITURA = /edit|write|patch/i;
const LECTURA = [[/exam\/(banco|respuestas)/i, 'Las situaciones se muestran en la parte 2.']];
const plano = (s) => s.replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim();

export default {
  id: 'examen-harness',
  async setup(ctx) {
    const motor = crearMotor(ctx.location.directory);
    const pendiente = new Map(); // sesion: texto que toca mostrar
    // Sesiones que escribieron test-online antes de tener rama. Se guarda para sobrevivir a un reinicio.
    const marca = (sessionID) => `examen:${sessionID}`;
    const enExamen = async (sessionID) => Boolean(await ctx.storage.get(marca(sessionID)));
    const vistos = new Map(); // mensaje ya procesado: texto

    const bloqueada = async (sessionID) => {
      const { fase } = motor.situacion();
      return ['sin-empezar', 'prompt', 'decisiones'].includes(fase) || (fase === 'sin-nombre' && await enExamen(sessionID));
    };

    async function seMostro(sessionID) {
      const partes = motor.opcionesActuales();
      if (!partes.length) return undefined;
      const mensajes = await ctx.session.context({ sessionID });
      const ultimo = [...mensajes].reverse().find((m) => m.type === 'assistant' || m.role === 'assistant');
      const texto = plano((ultimo?.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n'));
      return partes.every((p) => texto.includes(plano(p)));
    }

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
        salida = motor.procesar(texto, { canal: 'chat', mostrada: await seMostro(sessionID) });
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
          text: 'Examen en curso, fase de cambio. Haz solo lo que la persona pide en su ultimo mensaje y detente. No pases a la parte 2 (la persona escribe `listo`), no hagas push, no abras PR y no toques exam/, .opencode/ ni 02-DOCS/. Si falta una decision, preguntala en vez de tomarla.',
        });
      }
    });

    // Segunda barrera: vale aunque los permisos esten en "allow".
    await ctx.tool.hook('execute.before', async (event) => {
      if (pendiente.has(event.sessionID) || await bloqueada(event.sessionID)) throw new Error('Durante este paso del examen el agente no usa herramientas.');
      const { fase } = motor.situacion();
      if (!['cambio', 'cerrado'].includes(fase)) return;
      const entrada = JSON.stringify(event.input ?? {}).replaceAll(ctx.location.directory, '.');
      const reglas = /shell|bash|execute/i.test(event.tool) ? VETADO : ESCRITURA.test(event.tool) ? VETADO.slice(2) : LECTURA;
      for (const [patron, motivo] of reglas) if (patron.test(entrada)) throw new Error(motivo);
    });
  },
};
