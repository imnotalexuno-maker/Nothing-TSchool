// Prueba de calidad con tu clave de IA: `npm run evaluar:ia`. Hace una llamada real por caso y no corre en `npm test`.
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { askAI, TUTOR, aiEnabled } from '../src/services/ai.js';
import { promptLibre } from '../src/domain/ia-modo.js';
import { evaluarRespuesta, revisarCasos } from '../src/domain/evaluacion-ia.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const casos = JSON.parse(fs.readFileSync(path.join(aqui, 'casos-ia.json'), 'utf8'));
const errores = revisarCasos(casos);
if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}
if (!aiEnabled()) {
  console.error('Falta AI_API_KEY. Configúrala con npm run setup:ia.');
  process.exit(1);
}

let fallidos = 0;
for (const caso of casos) {
  const persona = caso.modo === 'todo';
  let respuesta = '';
  let fallos;
  try {
    respuesta = await askAI({
      system: persona ? promptLibre({ modo: 'todo', comportamiento: null }) : TUTOR,
      level: persona ? undefined : 'secundaria',
      text: caso.pregunta,
      buscar: Boolean(caso.buscar),
      temperature: persona ? undefined : 0.2,
      maxTokens: 600
    });
    fallos = evaluarRespuesta(caso, respuesta);
  } catch (e) {
    fallos = [`error: ${e.userMessage || e.message}`];
  }
  if (fallos.length) fallidos++;
  console.log(`${fallos.length ? '❌' : '✅'} ${caso.id}${fallos.length ? ' — ' + fallos.join('; ') : ''}`);
  if (fallos.length && respuesta) console.log(`   respuesta: ${respuesta.slice(0, 200).replace(/\n/g, ' / ')}`);
}
console.log(`\n${casos.length - fallidos} de ${casos.length} pasaron.`);
process.exitCode = fallidos ? 1 : 0;
