import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADMIN_SECTION, SECTIONS, renderMenu, renderMenuCaption } from '../src/domain/menu.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const commandNames = fs
  .readdirSync(path.join(here, '..', 'src', 'commands'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => f.slice(0, -3));
const full = (isAdmin = true) => {
  return renderMenu({ version: '1.0.0', plan: 'ultra', level: 'Secundaria', isAdmin, isPrincipal: isAdmin });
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

test('el menú muestra creador, propietario y datos de la cuenta', () => {
  const text = renderMenu({ version: '0.4.61', plan: 'ultra', level: 'Secundaria', isAdmin: true, isPrincipal: true });
  assert.match(text, /CREADOR Y PROPIETARIO[\s\S]*iAlex/);
  assert.match(text, /Plan: \*Ultra\*/);
  assert.match(text, /Rol: Propietario/);
  assert.match(text, /Nivel: Secundaria/);
  assert.match(text, /ASISTENTES DE DESARROLLO: ChatGPT · Claude/);
  assert.ok(!text.includes('━━━━━━━━━━━━━━━━━━━━'));
});

test('el menú muestra los límites reales de Basic, Pro y Ultra', () => {
  const text = full();
  assert.match(text, /10 consultas de IA\/día/);
  assert.match(text, /60 consultas de IA\/día/);
  assert.match(text, /IA sin límite/);
  assert.match(text, /6 mensajes de memoria en \/ia/);
  assert.match(text, /12 mensajes de memoria en \/ia/);
});

test('el menú se genera como un único texto compacto', () => {
  const text = full();
  assert.ok(text.length < 4000, 'el menú ocupa ' + text.length + ' caracteres y podría dividirse');
});


test('la descripción del póster conserva la cuenta y cabe en el límite de WhatsApp', () => {
  const caption = renderMenuCaption({ version: '0.4.64', plan: 'ultra', level: 'Secundaria', isAdmin: true, isPrincipal: true });
  assert.match(caption, /v0\.4\.64/);
  assert.match(caption, /Plan: Ultra · Rol: Propietario · Nivel: Secundaria/);
  assert.ok(caption.length <= 1024, 'la descripción supera el límite de WhatsApp');
});
