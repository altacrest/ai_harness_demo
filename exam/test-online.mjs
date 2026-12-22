#!/usr/bin/env node
// Guia del examen. Sortea por nombre de rama, registra cada decision y hace commit.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
process.chdir(git('rev-parse', '--show-toplevel'));

const salir = (m) => { console.error(m); process.exit(1); };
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

const leer = () => existsSync(archivo)
  ? JSON.parse(readFileSync(archivo, 'utf8'))
  : salir('Aun no empezaste: node exam/test-online.mjs iniciar');

function guardar(estado, mensaje) {
  mkdirSync('exam/respuestas', { recursive: true });
  writeFileSync(archivo, JSON.stringify(estado, null, 2) + '\n');
  git('add', '--', archivo);
  git('commit', '-m', mensaje, '--', archivo);
}

function mostrar(estado) {
  const i = estado.respuestas.length;
  if (!estado.prompt) return console.log('PASO: falta el prompt inicial. Lee exam/CASO.md.');
  if (i >= estado.sorteo.length) return console.log('Decisiones completas. Haz el cambio de exam/CASO.md y despues ejecuta: cerrar');
  const s = estado.sorteo[i];
  const p = banco.find((x) => x.id === s.id);
  console.log(`Decision ${i + 1} de ${estado.sorteo.length}\nSituacion: ${p.v[s.variante]}\n${p.q}\n`);
  s.opciones.forEach((o, k) => console.log(`${'ABCD'[k]}) ${p.o[o]}`));
  console.log('\nResponde con la letra y, en una linea, por que.');
}

const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'iniciar') {
  if (existsSync(archivo)) salir('El examen ya se inicio. Usa: siguiente');
  const estado = { nombre, inicio: new Date().toISOString(), sorteo: sorteo(), prompt: null, respuestas: [] };
  guardar(estado, `exam(${nombre}): inicio`);
  console.log('Examen iniciado. Lee exam/CASO.md y escribe tu prompt inicial.');
} else if (cmd === 'prompt') {
  const estado = leer();
  if (estado.prompt) salir('El prompt inicial ya esta registrado y no se cambia.');
  const texto = args.join(' ').trim();
  if (!texto) salir('Falta el texto del prompt.');
  estado.prompt = texto;
  guardar(estado, `exam(${nombre}): prompt inicial`);
  mostrar(estado);
} else if (cmd === 'siguiente') {
  mostrar(leer());
} else if (cmd === 'responder') {
  const estado = leer();
  if (!estado.prompt) salir('Falta el prompt inicial.');
  const s = estado.sorteo[estado.respuestas.length];
  if (!s) salir('No quedan decisiones.');
  const letra = (args[0] || '').toUpperCase();
  const porque = args.slice(1).join(' ').trim();
  if (!/^[ABCD]$/.test(letra) || !porque) salir('Uso: responder <A|B|C|D> "<por que>"');
  estado.respuestas.push({ id: s.id, variante: s.variante, opcion: s.opciones['ABCD'.indexOf(letra)], porque, hora: new Date().toISOString() });
  guardar(estado, `exam(${nombre}): decision ${estado.respuestas.length}`);
  mostrar(estado);
} else if (cmd === 'cerrar') {
  const estado = leer();
  if (estado.respuestas.length < estado.sorteo.length) salir('Faltan decisiones.');
  if (estado.fin) salir('El examen ya esta cerrado.');
  estado.fin = new Date().toISOString();
  estado.minutos = Math.round((new Date(estado.fin) - new Date(estado.inicio)) / 60000);
  guardar(estado, `exam(${nombre}): cierre`);
  console.log(`Cerrado en ${estado.minutos} min. Sube tu rama y abre el PR hacia test-harness.`);
} else {
  console.log('Comandos: iniciar | prompt "<texto>" | siguiente | responder <letra> "<por que>" | cerrar');
}
