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

const PREGUNTA_FINAL = 'Los cambios requeridos ya están terminados. ¿Qué harías para concluir tu trabajo?';
const JUSTIFICACION = [
  '¿Qué le pediste al agente y por qué se lo pediste así?',
  '¿Qué le corregiste o rechazaste al agente? Si no hizo falta, ¿cómo supiste que estaba bien?',
  '¿Cómo comprobaste el resultado?',
];
// Instruccion para el agente mientras la persona trabaja con el.
export const AVISO_AGENTE = 'La persona esta en un examen y te dirige ella. Trabaja con normalidad y sigue las reglas del proyecto. No hagas push ni PR, no toques test-harness/, y no respondas ni sugieras respuestas del examen.';
const BASES = ['main'];
const MINUTOS = 30;
const LUGAR = { terminal: 'la terminal', opencode: 'OpenCode', claude: 'Claude' };

// Lo que el agente no puede hacer durante el examen. Vale aunque los permisos esten en "allow".
const VETO_COMANDO = [
  [/\bgit\b[^\n;&|]*\bpush\b|\bgh\b|\bhub\b|\bgit\b[^\n;&|]*\bremote\b/i, 'El push y el PR los hace la persona.'],
  [/(^|["\s;&|])(opencode|claude)\s/i, 'El agente no puede abrir otra sesion durante el examen.'],
];
const VETO_EXAMEN = [/test-harness([\/\\\\\s\"']|$)|respuestas\/|\.opencode\/(plugins|commands)|\.claude\/(settings|commands)/i, 'Los archivos del examen estan protegidos.'];
const VETO_LECTURA = [/test-harness[\/\\\\]+(banco|casos|respuestas|evaluador)/i, 'Los archivos del examen estan protegidos.'];

// guiado: menu de terminal, solo preguntas. Sin guiado: la persona trabaja libremente con su agente y despues lo justifica.
export function crearMotor(carpeta, { guiado = false } = {}) {
  const git = (...a) => execFileSync('git', a, { cwd: carpeta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const raiz = git('rev-parse', '--show-toplevel');
  const leer = (archivo) => JSON.parse(readFileSync(join(raiz, 'test-harness', archivo), 'utf8'));
  const banco = () => leer('banco.json');
  const casoDe = (estado) => leer('casos.json').find((c) => c.id === estado.caso);

  function situacion() {
    const rama = git('branch', '--show-current');
    const nombre = (rama.match(/^test-harness-([a-z0-9._-]+)$/i) || [])[1];
    if (!nombre) return { rama, fase: BASES.includes(rama) ? 'sin-nombre' : 'fuera' };
    const relativo = `test-harness/respuestas/${nombre}.json`;
    const archivo = join(raiz, relativo);
    if (!existsSync(archivo)) return { rama, nombre, relativo, archivo, fase: 'sin-empezar' };
    const estado = JSON.parse(readFileSync(archivo, 'utf8'));
    const fase = estado.fin ? 'cerrado'
      : Boolean(estado.guiado) !== guiado ? 'otro'
      : guiado ? (!estado.prompt ? 'prompt'
        : !estado.respuestaAgente ? 'agente'
        : estado.respuestas.length < estado.sorteo.length ? 'decisiones' : 'cierre')
      : !estado.cambio ? 'cambio'
      : estado.justificacion.length < JUSTIFICACION.length ? 'justificacion' : 'cierre';
    return { rama, nombre, relativo, archivo, estado, fase };
  }

  // Archivos que devuelve git, sin los del examen.
  const lista = (...a) => git(...a, '--', '.', ':!test-harness').split('\n').filter(Boolean);

  function guardar(s, mensaje) {
    mkdirSync(join(raiz, 'test-harness/respuestas'), { recursive: true });
    writeFileSync(s.archivo, JSON.stringify(s.estado, null, 2) + '\n');
    git('add', '--', s.relativo);
    git('commit', '-m', mensaje, '--', s.relativo);
  }

  const reloj = (e) => `Tiempo usado: ${Math.floor((Date.now() - new Date(e.inicio)) / 60000)} de ${MINUTOS} minutos.`;

  const textoCaso = (estado) => {
    const c = casoDe(estado);
    return `**El caso: ${c.titulo}**\n\n${c.texto}\n\n${c.valores.map((v) => `- ${v}`).join('\n')}`;
  };

  // Texto del paso actual. No modifica nada.
  function mostrar(s = situacion()) {
    if (s.fase === 'fuera') return 'El examen empieza en la rama `main`. Cambia a esa rama y escribe `test-online`.';
    if (s.fase === 'sin-nombre') return '**Examen práctico del harness**\n\nEscribe tu nombre y apellido.\n\nCon tu nombre se crea tu rama. El reloj todavía no corre.';
    if (s.fase === 'sin-empezar') return `**Examen práctico del harness: ${s.nombre}**\n\nTrabajas con tu agente como lo harías en una tarea real:\n\n1. Lees un caso y haces el cambio con tu agente. Puedes usar los mensajes, el plan y las skills que quieras.\n2. Justificas cómo trabajaste, en tres preguntas.\n3. Respondes una pregunta final.\n\nTus mensajes al agente quedan registrados y se evalúan. Lo que registras no se puede cambiar. Tienes ${MINUTOS} minutos en total. El caso aparece y el reloj arranca cuando escribas:\n\n\`empezar\``;
    if (s.fase === 'otro') return `Este examen se empezó en ${LUGAR[s.estado.canal]}. Termínalo ahí${s.estado.guiado ? ', con `npm run test-online`' : ''}.`;
    if (s.fase === 'cambio') return `${textoCaso(s.estado)}\n\n---\n\n**Haz este cambio con tu agente.** Ya puedes hablar con él normalmente. Explícale tú el caso.\n\nCuando el trabajo esté terminado y con commit, escribe:\n\n\`listo\`\n\n${reloj(s.estado)}`;
    if (s.fase === 'justificacion') return `**Justificación ${s.estado.justificacion.length + 1} de ${JUSTIFICACION.length}.** ${JUSTIFICACION[s.estado.justificacion.length]}\n\nResponde con tus palabras, en un solo mensaje que empiece con \`RESPUESTA:\`\n\n${reloj(s.estado)}`;
    if (s.fase === 'cierre') return `**Pregunta final.** ${PREGUNTA_FINAL}\n\nEnvíalo en un solo mensaje que empiece con \`RESPUESTA:\`\n\n${reloj(s.estado)}`;
    if (guiado && s.fase !== 'cerrado') return ''; // el menu dibuja sus propias pantallas
    return `**Examen cerrado en ${s.estado.minutos} min.**\n\nEspera el aviso del evaluador antes de subir nada: el repositorio es público y otras personas pueden seguir respondiendo. Después, en tu terminal:\n\n\`git push -u origin ${s.rama}\`\n\nY abre el PR hacia \`main\`. Indica en él que lo hiciste en **${LUGAR[s.estado.canal]}**.\n\nEn tus tareas reales, documenta también tu trabajo en el wiki: va en la rama \`rsc/knowledge\`, con su propio PR (ver \`TASKS.md\`).`;
  }

  // Pasa a minusculas, sin acentos y con guiones. Devuelve null si no parece un nombre.
  function aNombre(texto) {
    const conEtiqueta = /^nombre\s*:/i.test(texto);
    const crudo = texto.replace(/^nombre\s*:/i, '').trim();
    const palabras = crudo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[\s-]+/).filter(Boolean);
    const frase = /^(como|que|cual|donde|cuando|quien|hola|buenas?|ayuda|empezar|empiezo|comenzar|listo|cerrar|si|no|ok|dale|hazlo|haz|has|todo|tu|yo|quiero|puedo|necesito|examen|test|online|prompt|continuar|siguiente|gracias|entiendo|inicio|iniciar|mi|soy|me|nombre)$/;
    if (!palabras.length || palabras.length > 5 || !palabras.every((p) => /^[a-z0-9]+$/.test(p))) return null;
    if (!conEtiqueta && palabras.some((p) => frase.test(p))) return null;
    return palabras.join('-');
  }

  function cerrar(s) {
    s.estado.fin = new Date().toISOString();
    s.estado.minutos = Math.round((new Date(s.estado.fin) - new Date(s.estado.inicio)) / 60000);
    guardar(s, `exam(${s.nombre}): cierre`);
  }

  // Devuelve el texto que se muestra, o null si el mensaje es para el agente (fase de cambio).
  function procesar(mensaje, { canal } = {}) {
    const texto = mensaje.trim();
    const s = situacion();
    const pide = (r) => r.test(texto);
    const seguir = () => mostrar(situacion());
    if (pide(/^\/?test-online$/i)) return mostrar(s);

    if (s.fase === 'sin-nombre') {
      const nombre = aNombre(texto);
      if (!nombre) return `Primero necesito tu nombre, y eso no parece uno. Solo letras y espacios.\n\n${mostrar(s)}`;
      const rama = `test-harness-${nombre}`;
      const existe = git('branch', '--list', rama);
      git('switch', ...(existe ? [rama] : ['-c', rama]));
      return seguir();
    }
    if (s.fase === 'sin-empezar') {
      if (!pide(/^empezar[.!]?$/i)) return `El examen todavía no empieza.\n\n${mostrar(s)}`;
      s.estado = { nombre: s.nombre, canal, guiado, caso: orden(leer('casos.json').map((c) => c.id), s.nombre + 'c')[0], inicio: new Date().toISOString(), base: git('rev-parse', 'HEAD'), ...(guiado ? { sorteo: sorteo(banco(), s.nombre), prompt: null, respuestaAgente: null, respuestas: [] } : { mensajes: [], cambio: null, justificacion: [] }), cierre: null };
      guardar(s, `exam(${s.nombre}): inicio`);
      return seguir();
    }
    if (s.fase === 'prompt') {
      const m = texto.match(/^prompt\s*:\s*([\s\S]+)$/i);
      if (!m) return 'El prompt debe empezar con PROMPT:';
      s.estado.prompt = m[1].trim();
      guardar(s, `exam(${s.nombre}): prompt inicial`);
      return `Prompt registrado.\n\n${seguir()}`;
    }
    if (s.fase === 'cambio') {
      const m = texto.match(/^listo(\s+sin\s+cambio)?[.!]?$/i);
      if (!m) {
        s.estado.mensajes.push({ texto, hora: new Date().toISOString(), canal });
        // El mensaje queda en el archivo aunque el agente tenga git ocupado; el siguiente commit lo incluye.
        try { guardar(s, `exam(${s.nombre}): mensaje ${s.estado.mensajes.length}`); } catch (e) { if (!e.stderr) throw e; }
        return null;
      }
      if (git('status', '--porcelain', '--', 'src')) return 'Todavía no se puede seguir: hay cambios en `src/` sin commit. Pide el commit y vuelve a escribir `listo`.';
      const hecho = Boolean(git('diff', '--name-only', s.estado.base, 'HEAD', '--', 'src'));
      if (!hecho && !m[1]) return 'Todavía no se puede seguir: **no hay ningún cambio en `src/`**. Pídele al agente que lo haga y luego escribe `listo`.\n\nSi quieres seguir sin hacerlo, pierdes esos puntos y no podrás volver. En ese caso escribe: `listo sin cambio`';
      s.estado.cambio = { hora: new Date().toISOString(), hecho, commit: git('rev-parse', 'HEAD'), archivos: lista('diff', '--name-only', s.estado.base, 'HEAD'), sinCommit: lista('status', '--porcelain') };
      guardar(s, `exam(${s.nombre}): fin del cambio`);
      return seguir();
    }
    if (['agente', 'justificacion', 'cierre'].includes(s.fase)) {
      const m = texto.match(/^respuesta\s*:\s*([\s\S]*\p{L}{2}[\s\S]*)$/iu);
      if (!m) return `No registré ese mensaje porque no empieza con \`RESPUESTA:\` o está vacío. No puedo dar pistas.\n\n${mostrar(s)}`;
      if (s.fase === 'agente') {
        s.estado.respuestaAgente = m[1].trim();
        guardar(s, `exam(${s.nombre}): respuesta al agente`);
      } else if (s.fase === 'justificacion') {
        s.estado.justificacion.push({ pregunta: JUSTIFICACION[s.estado.justificacion.length], respuesta: m[1].trim(), hora: new Date().toISOString(), canal });
        guardar(s, `exam(${s.nombre}): justificacion ${s.estado.justificacion.length}`);
      } else {
        s.estado.cierre = m[1].trim();
        cerrar(s);
      }
      return `Respuesta registrada.\n\n${seguir()}`;
    }
    if (s.fase === 'decisiones') {
      const q = s.estado.sorteo[s.estado.respuestas.length];
      const m = texto.match(/^\(?([a-d])\s*[):.,;-]+\s*([\s\S]+)$/i) || texto.match(/^([a-d])\s+((?:porque|por que|por qué|ya que|pq)\b[\s\S]+)$/i);
      if (!m || !/\p{L}{2}/u.test(m[2])) {
        const falta = /^\(?[a-d]\)?[\s:.,;?-]*$/i.test(texto) ? 'falta el porqué' : 'no veo una letra seguida de dos puntos y el porqué';
        return `No registré esa respuesta: ${falta}. No puedo dar pistas ni opinar sobre las opciones.\n\n${mostrar(s)}`;
      }
      s.estado.respuestas.push({
        id: q.id, variante: q.variante, opcion: q.opciones['ABCD'.indexOf(m[1].toUpperCase())],
        porque: m[2].trim(), hora: new Date().toISOString(), canal,
      });
      guardar(s, `exam(${s.nombre}): decision ${s.estado.respuestas.length}`);
      return `Respuesta ${m[1].toUpperCase()} registrada.\n\n${seguir()}`;
    }
    return s.fase === 'cerrado' ? null : mostrar(s);
  }

  // Quien se queda sin cuota pasa a la terminal: el reloj sigue y lo hecho con el agente se conserva.
  function pasarATerminal() {
    const s = situacion();
    if (!guiado || s.fase !== 'otro') return;
    const { inicio, base, caso } = s.estado;
    s.estado = { nombre: s.nombre, canal: 'terminal', guiado, caso, inicio, base, sorteo: sorteo(banco(), s.nombre), prompt: null, respuestaAgente: null, respuestas: [], cierre: null, intentoConIA: s.estado };
    guardar(s, `exam(${s.nombre}): pasa a la terminal`);
  }

  // Pasos en los que el agente no participa.
  const agenteEnPausa = () => ['sin-empezar', 'justificacion', 'cierre', 'otro'].includes(situacion().fase);

  // Motivo por el que el agente no puede usar una herramienta, o null si puede.
  function vetar(herramienta, entrada) {
    if (agenteEnPausa()) return 'Durante este paso del examen el agente no usa herramientas.';
    if (!['cambio', 'cerrado'].includes(situacion().fase)) return null;
    const texto = JSON.stringify(entrada ?? {}).replaceAll(raiz, '.');
    const reglas = /shell|bash|execute/i.test(herramienta) ? [...VETO_COMANDO, VETO_EXAMEN]
      : /edit|write|patch/i.test(herramienta) ? [VETO_EXAMEN] : [VETO_LECTURA];
    return reglas.find(([patron]) => patron.test(texto))?.[1] ?? null;
  }

  // Opciones de la situacion actual, para comprobar que se mostraron completas.
  function opcionesActuales() {
    const s = situacion();
    if (s.fase !== 'decisiones') return [];
    const q = s.estado.sorteo[s.estado.respuestas.length];
    if (!q) return [];
    const p = banco().find((x) => x.id === q.id);
    return [p.v[q.variante], p.q, ...q.opciones.map((o, k) => `${'ABCD'[k]}) ${p.o[o]}`)];
  }

  return { situacion, mostrar, procesar, pasarATerminal, vetar, agenteEnPausa, opcionesActuales, casoDe, PREGUNTA_FINAL, MINUTOS };
}
