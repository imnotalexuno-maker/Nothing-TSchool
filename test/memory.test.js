import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendMemoryEntry, clearMemory, getMemoryHistory, isMemoryEnabled, memoryStats, setMemoryEnabled } from '../src/services/memory.js';

const jid = `memory-test-${process.pid}@s.whatsapp.net`;

test('la memoria está aislada por chat y desactivada por defecto', () => {
  clearMemory(jid);
  setMemoryEnabled(jid, false);
  assert.equal(isMemoryEnabled(jid), false);
  assert.equal(appendMemoryEntry(jid, { content: 'no debe guardarse' }), false);
  assert.deepEqual(getMemoryHistory(jid), []);
});

test('persiste mensajes y recupera contexto reciente', () => {
  setMemoryEnabled(jid, true);
  assert.equal(appendMemoryEntry(jid, { role: 'user', speaker: 'Alex', content: 'Estamos creando Nothing TSchool' }), true);
  assert.equal(appendMemoryEntry(jid, { role: 'assistant', content: 'La versión objetivo es 0.4.75' }), true);
  const history = getMemoryHistory(jid, 'versión');
  assert.equal(history.length, 2);
  assert.match(history[0].content, /Alex/);
  assert.match(history[1].content, /0.4.75/);
  assert.equal(memoryStats(jid).entries, 2);
  clearMemory(jid);
  assert.equal(memoryStats(jid).entries, 0);
  setMemoryEnabled(jid, false);
});

test('la búsqueda recupera mensajes antiguos relacionados sin mezclar chats', () => {
  setMemoryEnabled(jid, true);
  appendMemoryEntry(jid, { content: 'El documento se llama arquitectura modular' });
  for (let i = 0; i < 14; i++) appendMemoryEntry(jid, { content: `Mensaje reciente ${i}` });
  const history = getMemoryHistory(jid, 'arquitectura modular');
  assert.ok(history.some((entry) => entry.content.includes('arquitectura modular')));
  assert.ok(!getMemoryHistory('otro-chat@s.whatsapp.net', 'arquitectura').length);
  clearMemory(jid);
  setMemoryEnabled(jid, false);
});
