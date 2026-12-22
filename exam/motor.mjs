// Motor del examen: recibe un mensaje de la persona, avanza como maximo un paso y devuelve el texto que se muestra.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const hash = (s) => createHash('sha256').update(s).digest('hex');
const orden = (lista, clave) => [...lista].sort((a, b) => hash(clave + a).localeCompare(hash(clave + b)));

// 6 decisiones: una por tema y dos mas de temas distintos.
function sorteo(banco, nombre) {
  const temas = ['harness', 'contexto', 'barreras', 'flujo'];
  const porTema = temas.map((t) => orden(banco.filter((p) => p.t === t).map((p) => p.id), nombre + 'q'));
  const ids = porTema.map((l) => l[0]);
  orden(temas, nombre + 't').slice(0, 2).forEach((t) => ids.push(porTema[temas.indexOf(t)][1]));
  return orden(ids, nombre + 'o').map((id) => ({
    id,
    variante: parseInt(hash(nombre + id + 'v').slice(0, 2), 16) % 2,
    opciones: orden(['0', '1', '2', '3'], nombre + id).map(Number),
  }));
}

export function crearMotor(carpeta) {
  const git = (...a) => execFileSync('git', a, { cwd: carpeta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const raiz = git('rev-parse', '--show-toplevel');
  const banco = () => JSON.parse(readFileSync(join(raiz, 'exam/banco.json'), 'utf8'));

  function situacion() {
    const rama = git('branch', '--show-current');
    const nombre = (rama.match(/^test-harness-([a-z0-9._-]+)$/i) || [])[1];
    if (!nombre) return { rama, fase: rama === 'test-harness' ? 'sin-nombre' : 'fuera' };
    const relativo = `exam/respuestas/${nombre}.json`;
    const archivo = join(raiz, relativo);
    if (!existsSync(archivo)) return { rama, nombre, relativo, archivo, fase: 'sin-empezar' };
    const estado = JSON.parse(readFileSync(archivo, 'utf8'));
    const fase = estado.fin ? 'cerrado'
      : !estado.prompt ? 'prompt'
      : estado.respuestas.length < estado.sorteo.length ? 'decisiones' : 'cambio';
    return { rama, nombre, relativo, archivo, estado, fase };
  }

  function guardar(s, mensaje) {
    mkdirSync(join(raiz, 'exam/respuestas'), { recursive: true });
    writeFileSync(s.archivo, JSON.stringify(s.estado, null, 2) + '\n');
    git('add', '--', s.relativo);
    git('commit', '-m', mensaje, '--', s.relativo);
  }

  const reloj = (e) => `Tiempo usado: ${Math.floor((Date.now() - new Date(e.inicio)) / 60000)} de 10 minutos.`;

  // Texto del paso actual. No modifica nada.
  function mostrar(s = situacion()) {
    if (s.fase === 'fuera') return 'El examen se hace en la rama `test-harness`. Cambia a esa rama y escribe `test-online`.';
    if (s.fase === 'sin-nombre') return '**Examen práctico del harness**\n\nPrimero creamos tu rama. Escribe tu nombre así, sin espacios ni tildes:\n\n`nombre: maria`';
    if (s.fase === 'sin-empezar') return `**Examen práctico del harness: ${s.nombre}**\n\n1. Lees el caso y escribes tu prompt inicial.\n2. Respondes 6 situaciones, una por una: una letra y el porqué. No se puede volver atrás.\n3. Haces el cambio con el agente y haces commit.\n4. Cierras el examen, subes tu rama y abres el PR.\n\nTienes 10 minutos. El reloj arranca cuando escribas:\n\n\`empezar\``;
    if (s.fase === 'prompt') return `${readFileSync(join(raiz, 'exam/CASO.md'), 'utf8').trim()}\n\n---\n\n**Paso 1: tu prompt inicial.** Se registra una sola vez. Escríbelo en un mensaje que empiece así:\n\n\`PROMPT: ...\`\n\n${reloj(s.estado)}`;
    if (s.fase === 'decisiones') {
      const i = s.estado.respuestas.length;
      const q = s.estado.sorteo[i];
      const p = banco().find((x) => x.id === q.id);
      const lineas = q.opciones.map((o, k) => `- **${'ABCD'[k]})** ${p.o[o]}`).join('\n');
      return `**Situación ${i + 1} de ${s.estado.sorteo.length}**\n\n${p.v[q.variante]}\n\n${p.q}\n\n${lineas}\n\nResponde con la letra, dos puntos y el porqué. Por ejemplo: \`X: porque...\`\n\n${reloj(s.estado)}`;
    }
    if (s.fase === 'cambio') return `**Decisiones completas.** Ahora dirige al agente para hacer el cambio del caso:\n\nEn el dashboard, cada tarjeta de módulo muestra su estado. ION y EDGE están **En pruebas**; los demás, **Activo**.\n\nCuando lo hayas verificado y tenga commit, escribe:\n\n\`cerrar\`\n\n${reloj(s.estado)}`;
    return `**Examen cerrado en ${s.estado.minutos} min.** Falta que tú, en tu terminal, subas la rama:\n\n\`git push -u origin ${s.rama}\`\n\nDespués abre el PR hacia \`test-harness\` y escribe en él cómo verificaste el cambio.`;
  }

  // Devuelve el texto que se muestra, o null si el mensaje es para el agente (fase de cambio).
  function procesar(mensaje, { canal, mostrada } = {}) {
    const texto = mensaje.trim();
    const s = situacion();
    const pide = (r) => r.test(texto);
    const seguir = () => mostrar(situacion());
    if (pide(/^\/?test-online$/i)) return mostrar(s);

    if (s.fase === 'sin-nombre') {
      const m = texto.match(/^nombre\s*:\s*(.+)$/i);
      if (!m) return mostrar(s);
      const nombre = m[1].trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9-]*$/.test(nombre)) return 'Ese nombre no sirve para una rama. Usa solo letras sin tilde, números y guiones. Por ejemplo: `nombre: maria-lopez`';
      const rama = `test-harness-${nombre}`;
      const existe = git('branch', '--list', rama);
      git('switch', ...(existe ? [rama] : ['-c', rama]));
      return seguir();
    }
    if (s.fase === 'sin-empezar') {
      if (!pide(/^empezar[.!]?$/i)) return mostrar(s);
      s.estado = { nombre: s.nombre, canal, inicio: new Date().toISOString(), sorteo: sorteo(banco(), s.nombre), prompt: null, respuestas: [] };
      guardar(s, `exam(${s.nombre}): inicio`);
      return seguir();
    }
    if (s.fase === 'prompt') {
      const m = texto.match(/^prompt\s*:\s*([\s\S]+)$/i);
      if (!m) return `Todavía no registré nada.\n\n${mostrar(s)}`;
      s.estado.prompt = m[1].trim();
      guardar(s, `exam(${s.nombre}): prompt inicial`);
      return `Prompt registrado.\n\n${seguir()}`;
    }
    if (s.fase === 'decisiones') {
      const m = texto.match(/^\(?([a-d])\s*[):.,;-]+\s*([\s\S]+)$/i) || texto.match(/^([a-d])\s+((?:porque|por que|por qué|ya que|pq)\b[\s\S]+)$/i);
      if (!m || !/\p{L}{2}/u.test(m[2])) return `Todavía no registré nada: falta la letra o el porqué. No puedo dar pistas ni opinar sobre las opciones.\n\n${mostrar(s)}`;
      const i = s.estado.respuestas.length;
      const q = s.estado.sorteo[i];
      s.estado.respuestas.push({
        id: q.id, variante: q.variante, opcion: q.opciones['ABCD'.indexOf(m[1].toUpperCase())],
        porque: m[2].trim(), hora: new Date().toISOString(), canal, ...(mostrada === undefined ? {} : { mostrada }),
      });
      guardar(s, `exam(${s.nombre}): decision ${i + 1}`);
      return `Respuesta ${m[1].toUpperCase()} registrada.\n\n${seguir()}`;
    }
    if (s.fase === 'cambio') {
      if (!pide(/^cerrar[.!]?$/i)) return null;
      if (git('status', '--porcelain', '--', 'src')) return 'No cerré el examen: hay cambios en `src/` sin commit. Haz commit y vuelve a escribir `cerrar`.';
      s.estado.fin = new Date().toISOString();
      s.estado.minutos = Math.round((new Date(s.estado.fin) - new Date(s.estado.inicio)) / 60000);
      guardar(s, `exam(${s.nombre}): cierre`);
      return seguir();
    }
    return null;
  }

  // Opciones de la situacion actual, para comprobar que se mostraron completas.
  function opcionesActuales() {
    const s = situacion();
    if (s.fase !== 'decisiones') return [];
    const q = s.estado.sorteo[s.estado.respuestas.length];
    const p = banco().find((x) => x.id === q.id);
    return [p.v[q.variante], p.q, ...q.opciones.map((o, k) => `${'ABCD'[k]}) ${p.o[o]}`)];
  }

  return { situacion, mostrar, procesar, opcionesActuales };
}
