#!/usr/bin/env node
// Para herramientas sin el plugin de OpenCode: recibe por la entrada estandar el mensaje literal de la persona.
import { readFileSync } from 'node:fs';
import { crearMotor } from './motor.mjs';

if (process.env.OPENCODE) { console.error('En OpenCode el examen lo conduce el plugin.'); process.exit(1); }
const motor = crearMotor(process.cwd());
const salida = motor.procesar(readFileSync(0, 'utf8'), { canal: 'script' });
console.log(salida ?? (motor.situacion().fase === 'cerrado' ? motor.mostrar() : 'Fase de cambio: atiende lo que pide la persona en su ultimo mensaje y detente. No hagas push ni PR, no toques exam/. Sigue pasando cada mensaje suyo por este script.'));
