import { test } from 'node:test';
import assert from 'node:assert/strict';
import { researchAI, aiConfig } from '../src/services/ai.js';

test('Gemini research uses Interactions Google Search and returns source citations', async () => {
  const previous = {
    key: process.env.AI_API_KEY,
    base: process.env.AI_BASE_URL,
    model: process.env.AI_SEARCH_MODEL,
    fetch: globalThis.fetch
  };
  process.env.AI_API_KEY = 'test-key';
  process.env.AI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';
  delete process.env.AI_SEARCH_MODEL;

  let request;
  globalThis.fetch = async (url, options) => {
    request = { url: String(url), options, body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      output_text: 'Resumen de prueba con información actual.',
      steps: [{
        type: 'model_output',
        content: [{
          type: 'text',
          annotations: [{ type: 'url_citation', title: 'Fuente de prueba', url: 'https://example.com/noticia' }]
        }]
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  try {
    assert.equal(aiConfig().searchModel, 'gemini-4-neon');
    const answer = await researchAI({ text: 'Investiga un tema reciente', level: null });
    assert.match(request.url, /\/v1beta\/interactions$/);
    assert.equal(request.body.model, 'gemini-4-neon');
    assert.deepEqual(request.body.tools, [{ type: 'google_search' }]);
    assert.match(request.options.headers['x-goog-api-key'], /test-key/);
    assert.match(request.body.input, /Fecha y hora actual del bot/);
    assert.match(answer, /Resumen de prueba/);
    assert.match(answer, /https:\/\/example\.com\/noticia/);
  } finally {
    if (previous.key === undefined) delete process.env.AI_API_KEY; else process.env.AI_API_KEY = previous.key;
    if (previous.base === undefined) delete process.env.AI_BASE_URL; else process.env.AI_BASE_URL = previous.base;
    if (previous.model === undefined) delete process.env.AI_SEARCH_MODEL; else process.env.AI_SEARCH_MODEL = previous.model;
    globalThis.fetch = previous.fetch;
  }
});
