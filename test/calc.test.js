import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calc, runMath } from '../src/domain/calc.js';

test('respeta precedencia y paréntesis', () => {
  assert.equal(calc('2+3*4'), 14);
  assert.equal(calc('(2+3)*4'), 20);
  assert.equal(calc('10 - 4 - 3'), 3);
});

test('potencia asociativa por la derecha y signo antes de la potencia', () => {
  assert.equal(calc('2^3^2'), 512);
  assert.equal(calc('-2^2'), -4);
  assert.equal(calc('2^-1'), 0.5);
  assert.equal(calc('2²+3³'), 31);
});

test('división, módulo, decimales y símbolos escolares', () => {
  assert.equal(calc('10/4'), 2.5);
  assert.equal(calc('10%4'), 2);
  assert.equal(calc('12 ÷ 4 • 2'), 6);
  assert.equal(calc('3 × 4'), 12);
  assert.equal(calc('50%'), 0.5);
});

test('constantes, raíces, trigonometría en grados y factoriales', () => {
  assert.equal(calc('√16'), 4);
  assert.ok(Math.abs(calc('π') - Math.PI) < 1e-12);
  assert.ok(Math.abs(calc('2π') - 2 * Math.PI) < 1e-12);
  assert.ok(Math.abs(calc('sin(30°)') - 0.5) < 1e-12);
  assert.equal(calc('5!'), 120);
  assert.equal(calc('|-7|+1'), 8);
  assert.equal(calc('C(5,2)'), 10);
  assert.equal(calc('P(5,2)'), 20);
  assert.equal(calc('log(1000)'), 3);
  assert.equal(calc('log(8,2)'), 3);
});

test('rechaza expresiones inválidas, variables sin valor y divisiones entre cero', () => {
  assert.throws(() => calc('2+'));
  assert.throws(() => calc('alert(1)'));
  assert.throws(() => calc('1/0'));
  assert.throws(() => calc('(1+2'));
  assert.throws(() => calc('√(-4)'));
  assert.throws(() => calc('x'.repeat(201)));
});

test('resuelve ecuaciones lineales y cuadráticas exactas', () => {
  assert.equal(runMath('2x+3=7'), '2x+3=7\nx = 2');
  assert.equal(runMath('X^2 - 5X + 6 = 0'), 'x^2 - 5x + 6 = 0\nx₁ = 2\nx₂ = 3');
  assert.equal(runMath('(x-1)^2=0'), '(x-1)^2=0\nx = 1');
});

test('reporta raíces complejas', () => {
  assert.match(runMath('x^2+1=0'), /x = ±i \(raíces complejas\)/);
  assert.match(runMath('x^2+2x+5=0'), /x = -1 ± 2i/);
});

test('resuelve sistemas de ecuaciones', () => {
  assert.equal(runMath('x+y=5; x-y=1'), 'x+y=5; x-y=1\nx = 3, y = 2');
});

test('resuelve ecuaciones no polinómicas con método numérico', () => {
  const out = runMath('x^3-x=0');
  assert.match(out, /x₁ = -1/);
  assert.match(out, /x₂ = 0/);
  assert.match(out, /x₃ = 1/);
});

test('evalúa comparaciones y el símbolo ><', () => {
  assert.match(runMath('3 >= 2'), /Verdadero/);
  assert.match(runMath('2 >< 3'), /Verdadero/);
  assert.match(runMath('2 ≠ 2'), /Falso/);
  assert.match(runMath('2+2=4'), /Verdadero/);
});

test('calcula derivadas, integrales y sumatorias', () => {
  assert.equal(runMath('derivada(x^2, x, 3)').endsWith('= 6'), true);
  assert.equal(runMath('integral(x^2, x, 0, 1)').endsWith('0.3333333333'), true);
  assert.equal(runMath('suma(k, k, 1, 10)').endsWith('= 55'), true);
});

test('da valores con "en" antes de resolver', () => {
  assert.match(runMath('2x+y=5 en y=1'), /x = 2/);
  assert.match(runMath('x*y en x=2, y=3'), /= 6/);
});

test('explica cuando falta una variable o hay demasiadas incógnitas', () => {
  assert.throws(() => runMath('x+y'), /Tiene variables/);
  assert.throws(() => runMath('x+y=3'), /Necesito el mismo número|necesito el mismo número/i);
});
