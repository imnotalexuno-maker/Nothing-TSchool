// Calculadora segura: analiza la expresión a mano, nunca usa eval.
// Admite números, + - * / % ^ y paréntesis.
export function calc(input) {
  const src = String(input).replace(/\s+/g, '');
  if (!src || src.length > 100 || !/^[0-9+\-*/^%().]+$/.test(src)) {
    throw new Error('Expresión no válida');
  }

  let i = 0;
  const eat = (c) => {
    if (src[i] === c) {
      i++;
      return true;
    }
    return false;
  };

  // expr = factor (('+'|'-') factor)*
  function expr() {
    let v = factor();
    for (;;) {
      if (eat('+')) v += factor();
      else if (eat('-')) v -= factor();
      else return v;
    }
  }

  // factor = unary (('*'|'/'|'%') unary)*
  function factor() {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary();
      else if (eat('/')) v /= unary();
      else if (eat('%')) v %= unary();
      else return v;
    }
  }

  // unary = ('-'|'+') unary | power   (así -2^2 = -4)
  function unary() {
    if (eat('-')) return -unary();
    if (eat('+')) return unary();
    return power();
  }

  // power = primary ('^' unary)?   (asociativo por la derecha)
  function power() {
    const base = primary();
    if (eat('^')) return base ** unary();
    return base;
  }

  function primary() {
    if (eat('(')) {
      const v = expr();
      if (!eat(')')) throw new Error('Falta )');
      return v;
    }
    const m = src.slice(i).match(/^\d+(\.\d+)?/);
    if (!m) throw new Error('Expresión no válida');
    i += m[0].length;
    return Number(m[0]);
  }

  const value = expr();
  if (i !== src.length) throw new Error('Expresión no válida');
  if (!Number.isFinite(value)) throw new Error('Resultado no válido');
  return value;
}
