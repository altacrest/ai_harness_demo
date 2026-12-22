#!/usr/bin/env node
// Para herramientas sin el plugin de OpenCode: recibe por la entrada estandar el mensaje literal de la persona.
import { readFileSync } from 'node:fs';
import { crearMotor } from './motor.mjs';

if (process.env.OPENCODE) { console.error('En OpenCode el examen lo conduce el plugin.'); process.exit(1); }
const salida = crearMotor(process.cwd()).procesar(readFileSync(0, 'utf8'), { canal: 'script' });
console.log(salida ?? 'Fase de cambio: atiende lo que pide la persona.');
