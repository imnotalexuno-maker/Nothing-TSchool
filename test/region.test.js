import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askAI, REGION, TUTOR } from '../src/services/ai.js';

// Simula la API de IA y devuelve lo que el bot envió.
async function enviarConMock(args) {
  const saved = {
    fetch: globalThis.fetch,
    key: process.env.AI_API_KEY,
    base: process.env.AI_BASE_URL,
    model: process.env.AI_MODEL
  };
  let enviado = null;
  process.env.AI_API_KEY = 'clave-de-prueba';
  process.env.AI_BASE_URL = 'https://api.openai.com/v1';
  process.env.AI_MODEL = 'modelo-de-prueba';
  globalThis.fetch = async (_url, opts) => {
    enviado = JSON.parse(opts.body);
    return new Response(JSON.stringify({ choices: [{ message: { content: 'listo' }, finish_reason: 'stop' }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' }
    });
  };
  try {
    const respuesta = await askAI(args);
    return { respuesta, system: enviado.messages[0].content };
  } finally {
    globalThis.fetch = saved.fetch;
    for (const [k, v] of [['AI_API_KEY', saved.key], ['AI_BASE_URL', saved.base], ['AI_MODEL', saved.model]]) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

test('cada consulta de IA lleva la región México y el nivel de la persona', async () => {
  const { respuesta, system } = await enviarConMock({ text: 'hola', level: 'primaria' });
  assert.equal(respuesta, 'listo');
  assert.ok(system.includes(REGION));
  assert.match(REGION, /México/);
  assert.ok(system.includes('Nivel de la persona: Primaria'));
});

test('sin nivel, la consulta también lleva la región México', async () => {
  const { system } = await enviarConMock({ text: 'hola' });
  assert.ok(system.includes(REGION));
  assert.ok(!system.includes('Nivel de la persona'));
});

test('el tutor no finge leer los libros: remite a /libros', () => {
  assert.match(TUTOR, /No tienes el texto de los libros/);
  assert.match(TUTOR, /\/libros/);
});
