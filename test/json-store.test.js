import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readJson, writeJsonAtomic } from '../src/utils/json-store.js';

test('readJson devuelve el JSON válido', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nothing-json-'));
  try {
    const file = path.join(dir, 'state.json');
    fs.writeFileSync(file, '{"ready":true}');
    assert.deepEqual(readJson(file, {}), { ready: true });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('readJson usa fallback ante archivo ausente o JSON inválido', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nothing-json-'));
  try {
    const file = path.join(dir, 'broken.json');
    fs.writeFileSync(file, '{broken');
    assert.deepEqual(readJson(file, { users: [] }), { users: [] });
    assert.deepEqual(readJson(path.join(dir, 'missing.json'), () => ({ safe: true })), { safe: true });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('writeJsonAtomic crea carpetas y conserva JSON completo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nothing-json-'));
  try {
    const file = path.join(dir, 'nested', 'state.json');
    const value = { counter: 3, users: ['a', 'b'] };
    writeJsonAtomic(file, value);
    assert.deepEqual(readJson(file), value);
    assert.deepEqual(fs.readdirSync(path.dirname(file)), ['state.json']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
