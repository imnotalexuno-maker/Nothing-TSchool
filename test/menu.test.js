import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADMIN_SECTION, SECTIONS, renderMenu } from '../src/domain/menu.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const commandNames = fs
  .readdirSync(path.join(here, '..', 'src', 'commands'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => f.slice(0, -3));
const full = (isAdmin = true) => {
  const { head, body } = renderMenu({ version: '1.0.0', plan: 'ultra', level: 'Secundaria', isAdmin });
  return `${head}\n${body}`;
};

test('el menú lista todos los comandos (menos /menu, que no se lista a sí mismo)', () => {
  const text = full();
  for (const name of commandNames) {
    if (name === 'menu') continue;
    assert.match(text, new RegExp(`(^|\\s)/${name}(\\s|$)`, 'm'), `falta /${name} en el menú`);
  }
});

test('el menú no nombra comandos que no existen', () => {
  const names = new Set(commandNames);
  const mentioned = [...full().matchAll(/(?:^|\s)\/([a-z][a-z0-9-]*)/g)].map((m) => m[1]);
  for (const name of mentioned) assert.ok(names.has(name), `/${name} no existe`);
});

test('las categorías van en el orden del diseño', () => {
  assert.deepEqual(SECTIONS.map((s) => s.title), [
    '📝 Tareas y estudio',
    '🧮 Matemáticas',
    '📅 Agenda',
    '🎨 Stickers',
    '🧰 Utilidades'
  ]);
  const text = full();
  const positions = SECTIONS.map((s) => text.indexOf(`*${s.title}*`));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

test('Admin solo aparece para el dueño y los admins', () => {
  assert.ok(full(true).includes(`*${ADMIN_SECTION.title}*`));
  assert.ok(!full(false).includes(`*${ADMIN_SECTION.title}*`));
});

test('los comandos de Pro y Ultra llevan su plan entre paréntesis', () => {
  const text = full();
  assert.match(text, /\/quiz <tema> \[n\] — preguntas de repaso \(Pro\)/);
  assert.match(text, /\/corregir .*\(Ultra\)/);
  assert.match(text, /\/estudio .*\(Ultra\)/);
});
