#!/usr/bin/env node
// Asistente del examen. Se ejecuta a mano en una terminal: pregunta, espera tu respuesta y hace commit.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
process.chdir(git('rev-parse', '--show-toplevel'));

const salir = (m) => { console.error(m); process.exit(1); };
if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.CLAUDECODE || process.env.OPENCODE) {
  salir('El examen lo ejecuta la persona en su propia terminal: node exam/test-online.mjs');
}
const rama = git('branch', '--show-current');
const nombre = (rama.match(/^test-harness-([a-z0-9._-]+)$/i) || [])[1];
if (!nombre) salir('Crea primero tu rama: git switch -c test-harness-<tu-nombre>');

const banco = JSON.parse(readFileSync('exam/banco.json', 'utf8'));
const archivo = `exam/respuestas/${nombre}.json`;
const orden = (lista, clave) => [...lista].sort((a, b) =>
  hash(clave + a).localeCompare(hash(clave + b)));
const hash = (s) => createHash('sha256').update(s).digest('hex');

// 6 decisiones: una por tema y dos mas de temas distintos.
function sorteo() {
  const temas = ['harness', 'contexto', 'barreras', 'flujo'];
  const porTema = temas.map((t) =>
    orden(banco.filter((p) => p.t === t).map((p) => p.id), nombre + 'q'));
  const ids = porTema.map((l) => l[0]);
  orden(temas, nombre + 't').slice(0, 2)
    .forEach((t) => ids.push(porTema[temas.indexOf(t)][1]));
  return orden(ids, nombre + 'o').map((id) => ({
    id,
    variante: parseInt(hash(nombre + id + 'v').slice(0, 2), 16) % 2,
    opciones: orden(['0', '1', '2', '3'], nombre + id).map(Number),
  }));
}

const leer = () => existsSync(archivo) ? JSON.parse(readFileSync(archivo, 'utf8')) : null;

function guardar(estado, mensaje) {
  mkdirSync('exam/respuestas', { recursive: true });
  writeFileSync(archivo, JSON.stringify(estado, null, 2) + '\n');
  git('add', '--', archivo);
  git('commit', '-m', mensaje, '--', archivo);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lineas = rl[Symbol.asyncIterator]();
rl.on('SIGINT', () => salir('\nPausado. Para continuar: node exam/test-online.mjs'));
async function preguntar(texto) {
  process.stdout.write(texto);
  const { value, done } = await lineas.next();
  if (done) salir('\nPausado. Para continuar: node exam/test-online.mjs');
  return value.trim();
}

let estado = leer();
if (estado?.fin) salir('Este examen ya esta cerrado.');

if (process.argv[2] === 'cerrar') {
  if (!estado || estado.respuestas.length < estado.sorteo.length) salir('Primero completa las decisiones: node exam/test-online.mjs');
  if (git('status', '--porcelain', '--', 'src')) salir('Hay cambios en src/ sin commit. Haz commit y vuelve a cerrar.');
  estado.fin = new Date().toISOString();
  estado.minutos = Math.round((new Date(estado.fin) - new Date(estado.inicio)) / 60000);
  guardar(estado, `exam(${nombre}): cierre`);
  console.log(`\nExamen cerrado en ${estado.minutos} min. Ahora tu subes tu rama y abres el PR:\n  git push -u origin ${rama}\nDestino del PR: test-harness. Escribe en el PR como verificaste el cambio.`);
  process.exit(0);
}

if (!estado) {
  console.log(`\nEXAMEN PRACTICO DEL HARNESS - ${nombre}\n\n  1. Lees el caso y escribes tu prompt inicial.\n  2. Respondes 6 situaciones: una letra y el porque. No se puede volver atras.\n  3. Haces el cambio con tu agente y haces commit.\n  4. Cierras, subes tu rama y abres el PR.\n\nTienes 10 minutos. El reloj arranca al continuar.\n`);
  await preguntar('Pulsa Enter para empezar...');
  estado = { nombre, inicio: new Date().toISOString(), sorteo: sorteo(), prompt: null, respuestas: [] };
  guardar(estado, `exam(${nombre}): inicio`);
}

if (!estado.prompt) {
  console.log('\n' + readFileSync('exam/CASO.md', 'utf8'));
  console.log('Escribe tu PROMPT INICIAL. Puede tener varias lineas. Termina con una linea que diga FIN.\n');
  const partes = [];
  for (;;) {
    const l = await preguntar('> ');
    if (l.toUpperCase() === 'FIN') {
      if (partes.join('').trim()) break;
      console.log('El prompt esta vacio.');
    } else partes.push(l);
  }
  estado.prompt = partes.join('\n').trim();
  guardar(estado, `exam(${nombre}): prompt inicial`);
}

while (estado.respuestas.length < estado.sorteo.length) {
  const i = estado.respuestas.length;
  const s = estado.sorteo[i];
  const p = banco.find((x) => x.id === s.id);
  console.log(`\n--- Situacion ${i + 1} de ${estado.sorteo.length} ---\n${p.v[s.variante]}\n${p.q}\n`);
  s.opciones.forEach((o, k) => console.log(`  ${'ABCD'[k]}) ${p.o[o]}`));
  let letra = '';
  while (!/^[ABCD]$/.test(letra)) letra = (await preguntar('\nTu letra (A, B, C o D): ')).toUpperCase();
  let porque = '';
  while (!porque) porque = await preguntar('Por que, en una linea: ');
  estado.respuestas.push({ id: s.id, variante: s.variante, opcion: s.opciones['ABCD'.indexOf(letra)], porque, hora: new Date().toISOString() });
  guardar(estado, `exam(${nombre}): decision ${i + 1}`);
}

console.log('\nDecisiones completas. Ahora:\n  1. Abre tu agente y haz el cambio del caso (exam/CASO.md). Haz commit.\n  2. Cierra con: node exam/test-online.mjs cerrar');
rl.close();
