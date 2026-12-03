import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES_CON_LIBROS, SIN_LIBROS, readerUrl, renderLibros } from '../src/domain/libros.js';
import command from '../src/commands/libros.js';

const claves = (nivel) => NIVELES_CON_LIBROS[nivel].libros.map((l) => l.clave);

function fakeCtx(args, level = null) {
  const out = [];
  return {
    out,
    args,
    level,
    prefix: '/',
    reply: async (t) => out.push(t),
    replyLong: async (t) => out.push(t)
  };
}

test('el catálogo tiene 39 libros de primaria y 23 de secundaria, sin claves repetidas', () => {
  assert.equal(claves('primaria').length, 39);
  assert.equal(new Set(claves('primaria')).size, 39);
  assert.equal(claves('secundaria').length, 23);
  assert.equal(new Set(claves('secundaria')).size, 23);
});

test('cada clave empieza con P (primaria) o S (secundaria) y su enlace es el lector oficial', () => {
  for (const [nivel, info] of Object.entries(NIVELES_CON_LIBROS)) {
    for (const l of info.libros) {
      assert.match(l.clave, /^[PS][0-6][A-Z]{3}$/);
      assert.equal(l.clave[0], nivel === 'primaria' ? 'P' : 'S');
      assert.equal(
        readerUrl(nivel, l.clave),
        `https://libros.conaliteg.gob.mx/pdf-reader/reader.html?nivel=${nivel}&ciclo=2026&clave=${l.clave}`
      );
    }
  }
});

test('/libros de un grado muestra sus libros, los de maestro que lo cubren y los multigrado, con enlace', () => {
  const texto = renderLibros('primaria', '3');
  assert.match(texto, /Múltiples lenguajes\. Tercer grado/);
  assert.match(texto, /clave=P3MLA/);
  assert.match(texto, /clave=P3LPM/); // libro de maestro: 3° y 4°
  assert.match(texto, /Cartografía de México y el mundo/); // multigrado
  assert.doesNotMatch(texto, /Cuarto grado/);
  assert.doesNotMatch(texto, /Quinto grado/);
});

test('un grado que no existe en el nivel se rechaza con el rango correcto', () => {
  assert.match(renderLibros('secundaria', '4'), /del 1 al 3/);
  assert.match(renderLibros('primaria', '7'), /del 1 al 6/);
});

test('sin grado, lista cada libro una sola vez y sin enlaces', () => {
  const primaria = renderLibros('primaria');
  assert.equal(primaria.split('\n').filter((l) => l.startsWith('• ')).length, 39);
  assert.doesNotMatch(primaria, /reader\.html/);

  const secundaria = renderLibros('secundaria');
  assert.equal(secundaria.split('\n').filter((l) => l.startsWith('• ')).length, 23);
  assert.doesNotMatch(secundaria, /reader\.html/);
});

test('bachillerato y universidad no tienen libros oficiales y no muestran enlaces', () => {
  for (const nivel of ['bachillerato', 'universidad']) {
    assert.equal(renderLibros(nivel), SIN_LIBROS[nivel]);
    assert.match(renderLibros(nivel), /No encontré/);
    assert.doesNotMatch(renderLibros(nivel), /https?:\/\//);
  }
});

test('/libros acepta nivel y grado en cualquier orden y usa tu nivel si no lo escribes', async () => {
  let ctx = fakeCtx(['3', 'primaria']);
  await command.run(ctx);
  assert.match(ctx.out[0], /Libros oficiales de Primaria/);
  assert.match(ctx.out[0], /3° grado/);

  ctx = fakeCtx(['2°'], 'secundaria');
  await command.run(ctx);
  assert.match(ctx.out[0], /Libros oficiales de Secundaria/);
  assert.match(ctx.out[0], /2° grado/);
});

test('/libros sin nivel ni texto válido muestra el uso', async () => {
  let ctx = fakeCtx([], null);
  await command.run(ctx);
  assert.match(ctx.out[0], /Uso: \/libros/);

  ctx = fakeCtx(['historia']);
  await command.run(ctx);
  assert.match(ctx.out[0], /Uso: \/libros/);
});
