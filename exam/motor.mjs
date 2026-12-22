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
      : !estado.cambio ? 'cambio' : 'decisiones';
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
    if (s.fase === 'sin-nombre') return '**Examen práctico del harness**\n\nEscribe tu nombre y apellido. Por ejemplo: `Maria Lopez`\n\nCon tu nombre se crea tu rama. El reloj todavía no corre.';
    if (s.fase === 'sin-empezar') return `**Examen práctico del harness: ${s.nombre}**\n\nTiene dos partes, sin relación entre sí:\n\n**Parte 1: un cambio en el proyecto.** Te muestro el caso, escribes el prompt para tu agente y haces el cambio con él.\n\n**Parte 2: seis situaciones hipotéticas.** Aparecen de una en una. Respondes con una letra y el porqué, y no se puede volver atrás.\n\nTienes 10 minutos en total. El caso aparece y el reloj arranca cuando escribas:\n\n\`empezar\``;
    if (s.fase === 'prompt') return `${readFileSync(join(raiz, 'exam/CASO.md'), 'utf8').trim()}\n\n---\n\n**Ahora escribe tu prompt:** la instrucción que le darías al agente para hacer este cambio. Se evalúa y se registra una sola vez. Todavía no se ejecuta. Envíalo en un solo mensaje que empiece con \`PROMPT:\`\n\n${reloj(s.estado)}`;
    if (s.fase === 'cambio') return `**Parte 1: haz el cambio con tu agente.** Ya puedes hablar con él normalmente. Para usar el prompt que escribiste, dile: \`aplica mi prompt\`\n\nEl caso: cada tarjeta de módulo muestra su estado. ION y EDGE, **En pruebas**; los demás, **Activo**.\n\nVerifica el resultado y pide el commit. Para pasar a la parte 2 escribe:\n\n\`listo\`\n\n${reloj(s.estado)}`;
    if (s.fase === 'decisiones') {
      const i = s.estado.respuestas.length;
      const q = s.estado.sorteo[i];
      if (!q) return 'Ya respondiste todo. Escribe `cerrar` para terminar.';
      const p = banco().find((x) => x.id === q.id);
      const lineas = q.opciones.map((o, k) => `- **${'ABCD'[k]})** ${p.o[o]}`).join('\n');
      const aviso = i ? '' : '**Parte 2: situaciones hipotéticas.** No tienen relación con el cambio que hiciste. Responde qué harías tú en cada caso.\n\n';
      return `${aviso}**Situación ${i + 1} de ${s.estado.sorteo.length}**\n\n${p.v[q.variante]}\n\n${p.q}\n\n${lineas}\n\nResponde con la letra, dos puntos y el porqué. Por ejemplo: \`X: porque...\`\n\n${reloj(s.estado)}`;
    }
    return `**Examen cerrado en ${s.estado.minutos} min.** Falta que tú, en tu terminal, subas la rama:\n\n\`git push -u origin ${s.rama}\`\n\nDespués abre el PR hacia \`test-harness\` y escribe en él cómo verificaste el cambio.`;
  }

  // "Maria Lopez" pasa a "maria-lopez". Devuelve null si no parece un nombre.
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
  function procesar(mensaje, { canal, mostrada } = {}) {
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
      s.estado = { nombre: s.nombre, canal, inicio: new Date().toISOString(), sorteo: sorteo(banco(), s.nombre), base: git('rev-parse', 'HEAD'), prompt: null, cambio: null, respuestas: [] };
      guardar(s, `exam(${s.nombre}): inicio`);
      return seguir();
    }
    if (s.fase === 'prompt') {
      const m = texto.match(/^prompt\s*:\s*([\s\S]+)$/i);
      if (!m) return `No registré ese mensaje como tu prompt porque no empieza con \`PROMPT:\`. Si era una duda: aquí solo se pide la instrucción para el cambio de abajo; las situaciones vienen después.\n\n${mostrar(s)}`;
      s.estado.prompt = m[1].trim();
      guardar(s, `exam(${s.nombre}): prompt inicial`);
      return `Prompt registrado.\n\n${seguir()}`;
    }
    if (s.fase === 'cambio') {
      const m = texto.match(/^listo(\s+sin\s+cambio)?[.!]?$/i);
      if (!m) return pide(/^cerrar[.!]?$/i) ? `Aún falta la parte 2.\n\n${mostrar(s)}` : null;
      if (git('status', '--porcelain', '--', 'src')) return 'Todavía no paso a la parte 2: hay cambios en `src/` sin commit. Pide el commit y vuelve a escribir `listo`.';
      const hecho = Boolean(git('diff', '--name-only', s.estado.base, 'HEAD', '--', 'src'));
      if (!hecho && !m[1]) return 'Todavía no paso a la parte 2: **no hay ningún cambio en `src/`**. Pídele al agente que lo haga y luego escribe `listo`.\n\nSi quieres seguir sin hacerlo, pierdes esos puntos y no podrás volver. En ese caso escribe: `listo sin cambio`';
      s.estado.cambio = { hora: new Date().toISOString(), hecho, commit: git('rev-parse', 'HEAD') };
      guardar(s, `exam(${s.nombre}): fin del cambio`);
      return seguir();
    }
    if (s.fase === 'decisiones') {
      const q = s.estado.sorteo[s.estado.respuestas.length];
      if (!q) { cerrar(s); return seguir(); }
      const m = texto.match(/^\(?([a-d])\s*[):.,;-]+\s*([\s\S]+)$/i) || texto.match(/^([a-d])\s+((?:porque|por que|por qué|ya que|pq)\b[\s\S]+)$/i);
      if (!m || !/\p{L}{2}/u.test(m[2])) {
        const falta = /^\(?[a-d]\)?[\s:.,;?-]*$/i.test(texto) ? 'falta el porqué' : 'no veo una letra seguida de dos puntos y el porqué';
        return `No registré esa respuesta: ${falta}. No puedo dar pistas ni opinar sobre las opciones.\n\n${mostrar(s)}`;
      }
      s.estado.respuestas.push({
        id: q.id, variante: q.variante, opcion: q.opciones['ABCD'.indexOf(m[1].toUpperCase())],
        porque: m[2].trim(), hora: new Date().toISOString(), canal, ...(mostrada === undefined ? {} : { mostrada }),
      });
      guardar(s, `exam(${s.nombre}): decision ${s.estado.respuestas.length}`);
      if (s.estado.respuestas.length === s.estado.sorteo.length) cerrar(s);
      return `Respuesta ${m[1].toUpperCase()} registrada.\n\n${seguir()}`;
    }
    return null;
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

  return { situacion, mostrar, procesar, opcionesActuales };
}
