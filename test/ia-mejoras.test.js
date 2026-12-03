import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askAI, TUTOR } from '../src/services/ai.js';
import { necesitaBusqueda } from '../src/domain/busqueda.js';
import { promptLibre } from '../src/domain/ia-modo.js';
import { appendMemoryEntry, clearMemory, getResumen, setMemoryEnabled } from '../src/services/memory.js';
import { actualizarResumen, CADA } from '../src/services/resumen.js';

// Simula Gemini: devuelve las respuestas en orden y guarda lo que se envió.
async function conGemini(respuestas, fn) {
  const guardado = { fetch: globalThis.fetch, key: process.env.AI_API_KEY, base: process.env.AI_BASE_URL };
  const envios = [];
  process.env.AI_API_KEY = 'clave-de-prueba';
  delete process.env.AI_BASE_URL;
  globalThis.fetch = async (_url, opts) => {
    envios.push(JSON.parse(opts.body));
    const r = respuestas.shift();
    return new Response(JSON.stringify(r.body), { status: r.status || 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const resultado = await fn();
    return { envios, resultado };
  } finally {
    globalThis.fetch = guardado.fetch;
    if (guardado.key === undefined) delete process.env.AI_API_KEY; else process.env.AI_API_KEY = guardado.key;
    if (guardado.base === undefined) delete process.env.AI_BASE_URL; else process.env.AI_BASE_URL = guardado.base;
  }
}

test('con buscar, Gemini recibe la herramienta de búsqueda', async () => {
  const { envios } = await conGemini([{ body: { output_text: 'listo' } }], () =>
    askAI({ text: 'noticias de hoy', buscar: true }));
  assert.deepEqual(envios[0].tools, [{ type: 'google_search' }]);
});

test('sin buscar, la petición no lleva herramientas', async () => {
  const { envios } = await conGemini([{ body: { output_text: 'listo' } }], () =>
    askAI({ text: '¿cuánto es 2 + 2?' }));
  assert.equal(envios[0].tools, undefined);
});

test('si Gemini rechaza la búsqueda, reintenta una vez sin ella', async () => {
  const { envios, resultado } = await conGemini(
    [{ status: 400, body: { error: { message: 'tool no soportada' } } }, { body: { output_text: 'listo' } }],
    () => askAI({ text: 'clima de hoy', buscar: true })
  );
  assert.equal(resultado, 'listo');
  assert.equal(envios.length, 2);
  assert.equal(envios[1].tools, undefined);
});

test('la búsqueda se activa con preguntas de datos recientes, no con tareas de siempre', () => {
  assert.equal(necesitaBusqueda('¿Quién es el presidente hoy?'), true);
  assert.equal(necesitaBusqueda('noticias de la semana'), true);
  assert.equal(necesitaBusqueda('¿Cuánto es 2 + 2?'), false);
  assert.equal(necesitaBusqueda(''), false);
});

test('el tutor recalcula antes de responder y corrige si no cuadra', () => {
  assert.match(TUTOR, /recalcula cada operación importante antes de responder/);
  assert.match(TUTOR, /corrígelo antes de responder/);
});

test('la persona de always null evita muletillas y no repite la pregunta', () => {
  const texto = promptLibre({ modo: 'todo', comportamiento: null });
  assert.match(texto, /sin repetir la pregunta/);
  assert.match(texto, /"¡Claro!"/);
});

test('el resumen solo se actualiza con memoria activa y suficientes mensajes nuevos', async () => {
  const jid = `resumen-test-${process.pid}@s.whatsapp.net`;
  clearMemory(jid);
  setMemoryEnabled(jid, false);
  let llamadas = 0;
  const ai = async () => { llamadas++; return 'x'; };
  assert.equal(await actualizarResumen(jid, ai), false);

  setMemoryEnabled(jid, true);
  for (let i = 0; i < CADA - 1; i++) appendMemoryEntry(jid, { role: 'user', content: `mensaje ${i}` });
  assert.equal(await actualizarResumen(jid, ai), false);
  assert.equal(llamadas, 0);
  clearMemory(jid);
  setMemoryEnabled(jid, false);
});

test('al juntar suficientes mensajes guarda un resumen y no lo repite de inmediato', async () => {
  const jid = `resumen-test2-${process.pid}@s.whatsapp.net`;
  clearMemory(jid);
  setMemoryEnabled(jid, true);
  for (let i = 0; i < CADA; i++) appendMemoryEntry(jid, { role: 'user', speaker: 'Ana', content: `mensaje ${i}` });
  let prompt = '';
  const ai = async ({ text }) => { prompt = text; return 'Ana estudia 3° de secundaria.'; };
  assert.equal(await actualizarResumen(jid, ai), true);
  assert.equal(getResumen(jid).texto, 'Ana estudia 3° de secundaria.');
  assert.match(prompt, /mensaje 0/);
  assert.equal(await actualizarResumen(jid, ai), false);
  clearMemory(jid);
  assert.equal(getResumen(jid), null);
  setMemoryEnabled(jid, false);
});
