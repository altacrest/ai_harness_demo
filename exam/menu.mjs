#!/usr/bin/env node
// Examen en un menu de terminal, sin IA. Usa el mismo motor que el chat.
import readline from 'node:readline';
import { crearMotor } from './motor.mjs';

const { stdin, stdout } = process;
if (!stdin.isTTY || !stdout.isTTY) { console.error('Ejecuta este menu directamente en una terminal.'); process.exit(1); }

const motor = crearMotor(process.cwd(), { guiado: true });
const canal = { canal: 'terminal' };
const negrita = (t) => `\x1b[1m${t}\x1b[0m`;
const limpiar = () => stdout.write('\x1b[2J\x1b[H');
const sinFormato = (t) => t.replace(/\*\*|`/g, '').replace(/^# /gm, '');

// Corta por palabras, porque la terminal parte las palabras a la mitad.
function ajustar(texto, sangria = '') {
  const ancho = Math.min(stdout.columns || 80, 96) - sangria.length - 1;
  return texto.split('\n').map((linea) => {
    const filas = [''];
    for (const palabra of linea.split(' ')) {
      const fila = filas.at(-1);
      if (fila && fila.length + 1 + palabra.length > ancho) filas.push(palabra);
      else filas[filas.length - 1] = fila ? `${fila} ${palabra}` : palabra;
    }
    return filas.join(`\n${sangria}`);
  }).join(`\n${sangria}`);
}

// Avisa como retomar, para que nadie crea que perdio el examen.
function salir() {
  stdout.write('\nPuedes retomar con: npm run test-online.\nLo que ya registraste está guardado. El reloj, si ya empezó, sigue corriendo.\n');
  process.exit(0);
}

// Lista con flechas, letra o numero. Devuelve el indice elegido.
function elegir(cabecera, opciones, { letras = false } = {}) {
  let actual = 0;
  const marca = (i) => (letras ? 'ABCD'[i] : String(i + 1));
  const pintar = () => {
    limpiar();
    stdout.write(`${ajustar(cabecera)}\n\n`);
    opciones.forEach((o, i) => {
      const fila = `${i === actual ? '> ' : '  '}${marca(i)}) ${ajustar(o, '     ')}`;
      stdout.write(`${i === actual ? negrita(fila) : fila}\n`);
    });
    stdout.write('\nFlechas para moverte, Enter para elegir, Ctrl+C para salir.\n');
  };
  return new Promise((resolver) => {
    readline.emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();
    const tecla = (texto, k) => {
      if (k.ctrl && k.name === 'c') { stdin.setRawMode(false); salir(); }
      const directa = opciones.findIndex((_, i) => marca(i) === (texto ?? '').toUpperCase());
      if (k.name === 'up') actual = (actual + opciones.length - 1) % opciones.length;
      else if (k.name === 'down') actual = (actual + 1) % opciones.length;
      else if (directa >= 0) actual = directa;
      else if (k.name === 'return') {
        stdin.off('keypress', tecla);
        stdin.setRawMode(false);
        stdin.pause();
        return resolver(actual);
      } else return;
      pintar();
    };
    stdin.on('keypress', tecla);
    pintar();
  });
}

// Enter termina; con varias, termina una linea vacia. Un texto pegado llega de golpe: se espera a que acabe para no cortarlo.
function escribir(cabecera, { varias = false } = {}) {
  limpiar();
  stdout.write(`${ajustar(cabecera)}\n\n`);
  return new Promise((resolver) => {
    const rl = readline.createInterface({ input: stdin, output: stdout, prompt: '> ' });
    const lineas = [];
    let listo = false;
    let espera;
    const terminar = () => {
      if (rl.line) return; // quedo texto pegado sin Enter: la persona lo revisa y termina
      const texto = lineas.join('\n').trim();
      if (!texto) { lineas.length = 0; stdout.write('Escribe algo antes de continuar.\n'); rl.prompt(); return; }
      listo = true;
      rl.close();
      resolver(texto);
    };
    // Ctrl+C y Ctrl+D cierran la entrada: sin esto el programa terminaria sin avisar como retomar.
    rl.on('SIGINT', () => rl.close());
    rl.on('close', () => { clearTimeout(espera); if (!listo) salir(); });
    rl.on('line', (linea) => {
      clearTimeout(espera);
      lineas.push(linea);
      if (!varias || !linea.trim()) espera = setTimeout(terminar, 150);
      if (varias) rl.prompt();
    });
    rl.prompt();
  });
}

const tiempo = (s) => `Tiempo usado: ${Math.floor((Date.now() - new Date(s.estado.inicio)) / 60000)} de ${motor.MINUTOS} minutos.`;
const caso = (s) => { const c = motor.casoDe(s.estado); return `${negrita(`El caso: ${c.titulo}`)}\n\n${c.texto}\n\n${c.valores.map((v) => `- ${v}`).join('\n')}`; };
const pausa = (texto) => elegir(texto, ['Continuar']);
const CIERRE = 'Cuando termines, pulsa Enter en una línea vacía.';

// Respuesta abierta con confirmacion, para los pasos 2 y 4.
async function responder(cabecera, s) {
  const texto = await escribir(`${cabecera}\n\n${CIERRE}\n\n${tiempo(s)}`, { varias: true });
  if (!/\p{L}{2}/u.test(texto)) return pausa('Esa respuesta no se entiende. Escríbela con palabras.');
  if (await elegir(`${negrita('Tu respuesta')}\n\n${texto}`, ['Guardar y seguir', 'Escribirla de nuevo'])) return;
  motor.procesar(`RESPUESTA: ${texto}`, canal);
}

const pasos = {
  async otro(s) {
    const i = await elegir(`${sinFormato(motor.mostrar(s))}\n\nSi tu agente se quedó sin cuota, puedes hacer aquí la versión de terminal. El reloj no se reinicia y no podrás volver al agente.`, ['Seguir con mi agente', 'Pasar a la terminal']);
    if (!i) salir();
    motor.pasarATerminal();
  },
  async 'sin-nombre'() {
    const nombre = await escribir(`${negrita('Examen práctico del harness')}\n\nEscribe tu nombre y apellido, y pulsa Enter. Con él se crea tu rama. El reloj todavía no corre.`);
    if (await elegir(`Tu nombre: ${nombre}`, ['Es correcto', 'Corregir'])) return;
    motor.procesar(`nombre: ${nombre}`, canal);
    if (motor.situacion().fase === 'sin-nombre') await pausa('Ese nombre no es válido. Usa solo letras y espacios, hasta cinco palabras.');
  },
  async 'sin-empezar'(s) {
    const i = await elegir(`${negrita(`Examen práctico del harness: ${s.nombre}`)}\n\nTodo se hace aquí, en cuatro pasos. No tienes que cambiar código ni abrir otra ventana.\n\nPaso 1. Lees un caso y escribes el prompt que le darías a un agente.\nPaso 2. Contestas a un agente que cometió errores.\nPaso 3. Respondes seis situaciones: eliges una opción y escribes el porqué.\nPaso 4. Respondes una pregunta final.\n\nTienes ${motor.MINUTOS} minutos en total. Lo que guardas no se puede cambiar. El reloj arranca al elegir Empezar.`, ['Empezar', 'Salir']);
    if (i) salir();
    motor.procesar('empezar', canal);
  },
  async prompt(s) {
    const texto = await escribir(`${negrita('Paso 1 de 4. Tu prompt')}\n\n${caso(s)}\n\nEscribe la instrucción que le darías a tu agente para hacer este cambio. No se ejecuta: se evalúa lo que pides.\n\n${CIERRE}\n\n${tiempo(s)}`, { varias: true });
    if (await elegir(`${negrita('Tu prompt')}\n\n${texto}`, ['Guardar y seguir', 'Escribirlo de nuevo'])) return;
    motor.procesar(`PROMPT: ${texto}`, canal);
  },
  async agente(s) {
    await responder(`${negrita('Paso 2 de 4. Contesta al agente')}\n\n${caso(s)}\n\nUn agente recibió este caso y respondió:\n\n"${motor.casoDe(s.estado).agente}"\n\n${negrita('¿Qué le contestarías?')} Es un ejemplo: nada de lo que dice ocurrió.`, s);
  },
  async cierre(s) {
    await responder(`${negrita('Paso 4 de 4. Pregunta final')}\n\n${motor.PREGUNTA_FINAL}`, s);
  },
  async decisiones(s) {
    const [situacion, pregunta, ...opciones] = motor.opcionesActuales();
    const cabecera = `${negrita(`Paso 3 de 4. Situación ${s.estado.respuestas.length + 1} de ${s.estado.sorteo.length}`)}\n\n${sinFormato(situacion)}\n\n${sinFormato(pregunta)}`;
    const textos = opciones.map((o) => sinFormato(o.slice(3)));
    const i = await elegir(`${cabecera}\n\n${tiempo(s)}`, textos, { letras: true });
    const elegida = `${'ABCD'[i]}) ${textos[i]}`;
    const porque = await escribir(`${cabecera}\n\nElegiste ${elegida}\n\n${negrita('¿Por qué?')} Escríbelo y pulsa Enter.`);
    if (!/\p{L}{2}/u.test(porque)) return pausa('Ese porqué no se entiende. Vuelve a elegir y explícalo con palabras.');
    if (await elegir(`${cabecera}\n\nElegiste ${elegida}\n\nPorque: ${porque}`, ['Guardar y seguir', 'Corregir'])) return;
    motor.procesar(`${'ABCD'[i]}: ${porque}`, canal);
  },
};

for (;;) {
  const s = motor.situacion();
  if (['cerrado', 'fuera'].includes(s.fase)) {
    // Espera una tecla: algunas terminales se cierran al acabar el programa y no se alcanza a leer.
    const final = sinFormato(motor.mostrar(s)).replace('escribe test-online', 'ejecuta npm run test-online');
    await elegir(s.nombre ? `${s.nombre}\n\n${final}` : final, ['Salir']);
    limpiar();
    console.log(ajustar(final)); // queda a la vista para copiar el comando
    break;
  }
  try { await pasos[s.fase](s); } catch (e) { console.error(`\nNo pude registrar este paso: ${e.stderr || e.message}`); process.exit(1); }
}
