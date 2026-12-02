// Motor matemático seguro. Nunca usa eval ni Function: tokeniza, analiza con precedencia
// de operadores y evalúa el árbol. Soporta variables, ecuaciones y sistemas (hasta 3 incógnitas),
// funciones trigonométricas y logarítmicas, combinatoria y cálculo numérico.

const MAX_LEN = 200;
const MAX_VARS = 3;
const PI = Math.PI;
const E = Math.E;
const REL_OPS = ['<=', '>=', '!=', '=', '<', '>'];
const FN_NAMES = [
  'sqrt', 'raiz', 'cbrt', 'abs', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan',
  'log2', 'log', 'ln', 'exp', 'floor', 'ceil', 'round', 'min', 'max', 'gcd', 'lcm',
  'derivada', 'integral', 'suma', 'c', 'p'
].sort((a, b) => b.length - a.length);
const ALLOWED_RE = /^[a-z0-9\s+\-*/%^!()|,;=<>.√°π²³]+$/;

// Normaliza la entrada: minúsculas, sin acentos y símbolos de escuela convertidos a operadores.
function normalize(s) {
  // Los símbolos van primero: NFD descompondría "≠" en "=" más una marca combinante.
  return String(s)
    .replace(/−/g, '-')
    .replace(/[×•·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠|<>|></g, '!=')
    .replace(/==/g, '=')
    .replace(/\*\*/g, '^')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }

    const num = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
    if (num) { out.push({ t: 'num', v: Number(num[0]) }); i += num[0].length; continue; }

    if (/[a-z]/.test(ch)) {
      const fn = FN_NAMES.find((n) => src.startsWith(n, i) && src[i + n.length] === '(');
      if (fn) { out.push({ t: 'fn', v: fn }); i += fn.length; continue; }
      if (src.startsWith('pi', i)) { out.push({ t: 'num', v: PI }); i += 2; continue; }
      if (ch === 'e') { out.push({ t: 'num', v: E }); i++; continue; }
      out.push({ t: 'id', v: ch }); i++; continue; // variable: x, y, z...
    }

    if (ch === 'π') { out.push({ t: 'num', v: PI }); i++; continue; }
    if (ch === '²' || ch === '³') {
      out.push({ t: 'op', v: '^' }, { t: 'num', v: ch === '²' ? 2 : 3 });
      i++; continue;
    }

    const rel = REL_OPS.find((o) => src.startsWith(o, i));
    if (rel) { out.push({ t: 'op', v: rel }); i += rel.length; continue; }

    if (ch === '%') {
      // 50% es porcentaje; 10%3 es módulo
      const rest = src.slice(i + 1).trimStart();
      const percent = rest === '' || /^[)<>=!,;+\-*/]/.test(rest);
      out.push({ t: percent ? 'pct' : 'op', v: '%' });
      i++; continue;
    }

    if ('+-*/^!()|,;√°'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    throw new Error('Expresión no válida');
  }
  return out;
}

// Parte la lista de tokens por "," o ";" que estén fuera de paréntesis.
function splitTop(tokens) {
  const parts = [[]];
  let depth = 0;
  for (const t of tokens) {
    if (t.t === 'op' && t.v === '(') depth++;
    if (t.t === 'op' && t.v === ')') depth--;
    if (depth === 0 && t.t === 'op' && (t.v === ',' || t.v === ';')) { parts.push([]); continue; }
    parts[parts.length - 1].push(t);
  }
  return parts;
}

// Analizador por precedencia. Gramática:
// relación -> expr [relop expr]
// expr     -> término (('+'|'-') término)*
// término  -> implícita (('*'|'/'|'%') implícita)*
// implícita-> unario (unario)*        (2x, 2(3+1), 2π: multiplicación implícita)
// unario   -> ('-'|'+') unario | potencia
// potencia -> postfijo ('^' unario)?  (asociativa por la derecha; -2^2 = -4)
// postfijo -> primario ('!' | % | °)*
function parseTokens(tokens) {
  if (!tokens.length) throw new Error('Escribe una expresión');
  let p = 0;
  let absOpen = 0;
  const isOp = (v) => tokens[p] && tokens[p].t === 'op' && tokens[p].v === v;
  const eat = (v) => { if (isOp(v)) { p++; return true; } return false; };
  const need = (v) => { if (!eat(v)) throw new Error('Expresión no válida'); };
  const bin = (op, a, b) => ({ t: 'bin', op, a, b });

  const startsPrimary = () => {
    const t = tokens[p];
    if (!t) return false;
    if (t.t === 'num' || t.t === 'id' || t.t === 'fn') return true;
    if (t.t === 'op') return t.v === '(' || t.v === '√' || (t.v === '|' && absOpen === 0);
    return false;
  };

  function primary() {
    const t = tokens[p];
    if (!t) throw new Error('Expresión incompleta');
    if (t.t === 'num') { p++; return { t: 'num', v: t.v }; }
    if (t.t === 'id') { p++; return { t: 'var', n: t.v }; }
    if (t.t === 'fn') {
      p++;
      need('(');
      const args = [];
      if (!eat(')')) {
        do { args.push(expr()); } while (eat(','));
        need(')');
      }
      return { t: 'fn', n: t.v, args };
    }
    if (t.t === 'op') {
      if (t.v === '(') { p++; const e = expr(); need(')'); return e; }
      if (t.v === '√') { p++; return { t: 'fn', n: 'sqrt', args: [unary()] }; }
      if (t.v === '|' && absOpen === 0) {
        p++; absOpen++;
        const e = expr();
        absOpen--;
        need('|');
        return { t: 'fn', n: 'abs', args: [e] };
      }
    }
    throw new Error('Expresión no válida');
  }

  function postfix() {
    let f = primary();
    for (;;) {
      if (eat('!')) f = { t: 'fact', a: f };
      else if (tokens[p] && tokens[p].t === 'pct') { p++; f = { t: 'pct', a: f }; }
      else if (eat('°')) f = { t: 'deg', a: f };
      else return f;
    }
  }

  function power() {
    const base = postfix();
    if (eat('^')) return bin('^', base, unary());
    return base;
  }

  function unary() {
    if (eat('-')) return { t: 'neg', a: unary() };
    if (eat('+')) return unary();
    return power();
  }

  function implicit() {
    let f = unary();
    while (startsPrimary()) f = bin('*', f, unary());
    return f;
  }

  function term() {
    let f = implicit();
    for (;;) {
      if (eat('*')) f = bin('*', f, implicit());
      else if (eat('/')) f = bin('/', f, implicit());
      else if (eat('%')) f = bin('%', f, implicit());
      else return f;
    }
  }

  function expr() {
    let f = term();
    for (;;) {
      if (eat('+')) f = bin('+', f, term());
      else if (eat('-')) f = bin('-', f, term());
      else return f;
    }
  }

  function relation() {
    const a = expr();
    const t = tokens[p];
    if (t && t.t === 'op' && REL_OPS.includes(t.v)) {
      p++;
      return { t: 'cmp', op: t.v, a, b: expr() };
    }
    return a;
  }

  const node = relation();
  if (p !== tokens.length) throw new Error('Expresión no válida');
  return node;
}

class MissingVar extends Error {}

const check = (r) => {
  if (!Number.isFinite(r)) throw new Error('Resultado no real o demasiado grande');
  return r;
};

const withVar = (env, name, value) => {
  const e = new Map(env);
  e.set(name, value);
  return e;
};

function binop(op, a, b) {
  switch (op) {
    case '+': return check(a + b);
    case '-': return check(a - b);
    case '*': return check(a * b);
    case '/': if (b === 0) throw new Error('No se puede dividir entre cero'); return check(a / b);
    case '%': if (b === 0) throw new Error('No se puede dividir entre cero'); return check(a % b);
    case '^': return check(a ** b);
    default: throw new Error('Operador no válido');
  }
}

const isInt = (v) => Number.isInteger(v);

function combinations(n, r, perm) {
  if (!isInt(n) || !isInt(r) || n < 0 || r < 0 || r > n || n > 170) throw new Error('C y P necesitan enteros con 0 ≤ r ≤ n ≤ 170');
  let out = 1;
  for (let k = 0; k < r; k++) out *= (n - k);
  if (!perm) {
    for (let k = 2; k <= r; k++) out /= k;
  }
  return Math.round(out * 1e6) / 1e6 === out ? out : check(out);
}

function ev(node, env) {
  switch (node.t) {
    case 'num': return node.v;
    case 'var':
      if (!env.has(node.n)) throw new MissingVar(`Falta el valor de ${node.n}`);
      return env.get(node.n);
    case 'neg': return -ev(node.a, env);
    case 'pct': return ev(node.a, env) / 100;
    case 'deg': return ev(node.a, env) * PI / 180;
    case 'fact': {
      const v = ev(node.a, env);
      if (!isInt(v) || v < 0 || v > 170) throw new Error('El factorial solo es para enteros de 0 a 170');
      let r = 1;
      for (let k = 2; k <= v; k++) r *= k;
      return r;
    }
    case 'bin': return binop(node.op, ev(node.a, env), ev(node.b, env));
    case 'fn': return callFn(node.n, node.args, env);
    case 'cmp': throw new Error('Una comparación no es un valor numérico');
    default: throw new Error('Expresión no válida');
  }
}

function callFn(name, args, env) {
  const n = args.length;
  const arity = (k) => { if (n !== k) throw new Error(`${name}() necesita ${k} dato(s)`); };
  const v = (i) => ev(args[i], env);
  const one = (fn) => { arity(1); return check(fn(v(0))); };

  switch (name) {
    case 'sqrt':
    case 'raiz':
      arity(1);
      if (v(0) < 0) throw new Error('No hay raíz real de un número negativo');
      return Math.sqrt(v(0));
    case 'cbrt': return one(Math.cbrt);
    case 'abs': return one(Math.abs);
    case 'sin': return one(Math.sin);
    case 'cos': return one(Math.cos);
    case 'tan': return one(Math.tan);
    case 'asin': return one(Math.asin);
    case 'acos': return one(Math.acos);
    case 'atan': return one(Math.atan);
    case 'sinh': return one(Math.sinh);
    case 'cosh': return one(Math.cosh);
    case 'tanh': return one(Math.tanh);
    case 'exp': return one(Math.exp);
    case 'floor': return one(Math.floor);
    case 'ceil': return one(Math.ceil);
    case 'round': return one(Math.round);
    case 'ln':
      arity(1);
      if (v(0) <= 0) throw new Error('El logaritmo necesita un número positivo');
      return Math.log(v(0));
    case 'log2':
      arity(1);
      if (v(0) <= 0) throw new Error('El logaritmo necesita un número positivo');
      return Math.log2(v(0));
    case 'log':
      if (n === 1) {
        if (v(0) <= 0) throw new Error('El logaritmo necesita un número positivo');
        return Math.log10(v(0));
      }
      arity(2);
      if (v(0) <= 0 || v(1) <= 0 || v(1) === 1) throw new Error('Logaritmo fuera de dominio');
      return check(Math.log(v(0)) / Math.log(v(1)));
    case 'min':
    case 'max': {
      if (n < 1) throw new Error(`${name}() necesita al menos un dato`);
      const vals = args.map((a) => ev(a, env));
      return name === 'min' ? Math.min(...vals) : Math.max(...vals);
    }
    case 'gcd':
    case 'lcm': {
      arity(2);
      let a = Math.abs(v(0)), b = Math.abs(v(1));
      if (!isInt(a) || !isInt(b)) throw new Error(`${name}() necesita enteros`);
      const g0 = (x, y) => (y === 0 ? x : g0(y, x % y));
      const g = g0(a, b);
      return name === 'gcd' ? g : (g === 0 ? 0 : (a * b) / g);
    }
    case 'c': arity(2); return combinations(v(0), v(1), false);
    case 'p': arity(2); return combinations(v(0), v(1), true);
    case 'derivada': {
      arity(3);
      const bound = args[1];
      if (bound.t !== 'var') throw new Error('derivada(f, x, punto): el segundo dato es la variable');
      const a = v(2);
      const F = (t) => ev(args[0], withVar(env, bound.n, t));
      const h = 1e-4 * Math.max(1, Math.abs(a));
      const d1 = (F(a + h) - F(a - h)) / (2 * h);
      const h2 = h / 2;
      const d2 = (F(a + h2) - F(a - h2)) / (2 * h2);
      return check((4 * d2 - d1) / 3); // Richardson: más preciso que una diferencia simple
    }
    case 'integral':
    case 'suma': {
      arity(4);
      const bound = args[1];
      if (bound.t !== 'var') throw new Error(`${name}(f, x, a, b): el segundo dato es la variable`);
      const a = v(2), b = v(3);
      const F = (t) => ev(args[0], withVar(env, bound.n, t));
      if (name === 'suma') {
        if (!isInt(a) || !isInt(b)) throw new Error('suma() necesita límites enteros');
        if (b - a > 100000) throw new Error('Demasiados términos en la suma');
        let s = 0;
        for (let k = a; k <= b; k++) s += F(k);
        return check(s);
      }
      const N = 2000; // Simpson compuesto
      const h = (b - a) / N;
      let s = F(a) + F(b);
      for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * F(a + i * h);
      return check((s * h) / 3);
    }
    default: throw new Error(`Función desconocida: ${name}`);
  }
}

// Variables libres de un árbol (las que lo ligan derivada, integral o suma no cuentan).
function freeVars(node, bound = new Set(), out = new Set()) {
  switch (node.t) {
    case 'var': if (!bound.has(node.n)) out.add(node.n); break;
    case 'neg': case 'pct': case 'deg': case 'fact': freeVars(node.a, bound, out); break;
    case 'bin': case 'cmp': freeVars(node.a, bound, out); freeVars(node.b, bound, out); break;
    case 'fn':
      if (['derivada', 'integral', 'suma'].includes(node.n) && node.args.length >= 2 && node.args[1].t === 'var') {
        freeVars(node.args[0], new Set([...bound, node.args[1].n]), out);
        node.args.slice(2).forEach((a) => freeVars(a, bound, out));
      } else {
        node.args.forEach((a) => freeVars(a, bound, out));
      }
      break;
    default: break;
  }
  return out;
}

const fmt = (v) => {
  if (Math.abs(v) < 1e-12) return '0';
  const r = Math.round(v);
  if (Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v))) return String(r);
  return String(Number(v.toPrecision(10)));
};

// Si f(t) es un polinomio de grado ≤ 2, devuelve sus coeficientes exactos.
function quadraticOf(f) {
  const f0 = f(0), f1 = f(1), f2 = f(2), fm1 = f(-1), f3 = f(3);
  if (![f0, f1, f2, fm1, f3].every(Number.isFinite)) return null;
  const a = (f2 - 2 * f1 + f0) / 2;
  const b = f1 - f0 - a;
  const c = f0;
  const tol = 1e-9 * (1 + Math.abs(f0) + Math.abs(f1) + Math.abs(f2) + Math.abs(f3));
  if (Math.abs(fm1 - (a - b + c)) > tol || Math.abs(f3 - (9 * a + 3 * b + c)) > tol) return null;
  return { a, b, c };
}

// Resuelve una ecuación de una incógnita de grado ≤ 2 de forma exacta (incluye complejas).
function exactUnivariate(f) {
  const q = quadraticOf(f);
  if (!q) return null;
  const { a, b, c } = q;
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return Math.abs(c) < 1e-9 ? 'todos' : [];
    return [-c / b];
  }
  const disc = b * b - 4 * a * c;
  if (Math.abs(disc) < 1e-12) return [-b / (2 * a)];
  if (disc > 0) {
    const s = Math.sqrt(disc);
    return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y);
  }
  return { complex: true, re: -b / (2 * a), im: Math.sqrt(-disc) / (2 * Math.abs(a)) };
}

const SUB = ['₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];
const MAX_SHOWN = 8;

// Newton con retroceso desde una rejilla de puntos de partida. Funciona para sistemas no lineales.
function solveNumeric(eqs, names, env) {
  const n = names.length;
  const F = (x) => {
    try {
      const e = new Map(env);
      names.forEach((nm, i) => e.set(nm, x[i]));
      const r = eqs.map((q) => ev(q, e));
      return r.every(Number.isFinite) ? r : null;
    } catch {
      return null;
    }
  };
  const norm = (v) => Math.max(...v.map(Math.abs));

  const jacobian = (x) => {
    const J = Array.from({ length: n }, () => Array(n).fill(0));
    for (let j = 0; j < n; j++) {
      const h = 1e-6 * Math.max(1, Math.abs(x[j]));
      const xp = [...x], xm = [...x];
      xp[j] += h; xm[j] -= h;
      const fp = F(xp), fm = F(xm);
      if (!fp || !fm) return null;
      for (let i = 0; i < n; i++) J[i][j] = (fp[i] - fm[i]) / (2 * h);
    }
    return J;
  };

  // Eliminación de Gauss-Jordan con pivote parcial
  const solveLinear = (A, b) => {
    const M = A.map((row, i) => [...row, b[i]]);
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-12) return null;
      [M[c], M[piv]] = [M[piv], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  };

  const determinant = (A) => {
    const M = A.map((row) => [...row]);
    let det = 1;
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      if (Math.abs(M[piv][c]) < 1e-14) return 0;
      if (piv !== c) { [M[c], M[piv]] = [M[piv], M[c]]; det = -det; }
      det *= M[c][c];
      for (let r = c + 1; r < n; r++) {
        const f = M[r][c] / M[c][c];
        for (let k = c; k < n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return det;
  };

  const newton = (x0) => {
    let x = x0;
    let f = F(x);
    if (!f) return null;
    for (let it = 0; it < 80; it++) {
      if (norm(f) < 1e-10) return x;
      const J = jacobian(x);
      if (!J) return null;
      const d = solveLinear(J, f.map((v) => -v));
      if (!d) return null;
      let t = 1;
      let moved = false;
      while (t > 1e-4) {
        const xn = x.map((v, i) => v + t * d[i]);
        const fn = F(xn);
        if (fn && norm(fn) < norm(f)) { x = xn; f = fn; moved = true; break; }
        t /= 2;
      }
      if (!moved) break;
    }
    return norm(f) < 1e-8 ? x : null;
  };

  const grid = n === 1 ? [-100, -30, -10, -3, -1, -0.5, 0, 0.5, 1, 3, 10, 30, 100] : [-10, -3, -1, 0, 1, 3, 10];
  const starts = [[]];
  for (let k = 0; k < n; k++) {
    const next = [];
    for (const s of starts) for (const g of grid) next.push([...s, g]);
    starts.splice(0, starts.length, ...next);
  }

  const roots = [];
  const known = (r) => roots.some((q) => norm(q.map((v, i) => v - r[i])) < 1e-6);
  for (const s of starts) {
    const r = newton(s);
    if (r && !known(r)) roots.push(r);
    if (roots.length >= 40) break;
  }

  // Para una sola incógnita, también busca cambios de signo por si Newton se escapó
  if (n === 1 && roots.length < 40) {
    const g = (t) => F([t])?.[0];
    let prevT = -100, prevV = g(prevT);
    for (let t = -99.99; t <= 100 + 1e-9 && roots.length < 40; t = Math.round((t + 0.01) * 1e8) / 1e8) {
      const v = g(t);
      if (prevV !== null && v !== null && Math.sign(prevV) !== Math.sign(v) && prevV !== 0) {
        let lo = prevT, hi = t, flo = prevV;
        for (let k = 0; k < 60; k++) {
          const mid = (lo + hi) / 2;
          const fm = g(mid);
          if (fm === null) break;
          if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else hi = mid;
        }
        const r = [(lo + hi) / 2];
        if (!known(r)) roots.push(r);
      }
      prevT = t; prevV = v;
    }
  }

  roots.sort((a, b) => (n === 1 ? a[0] - b[0] : 0));
  const singular = n > 1 && roots.some((r) => {
    const J = jacobian(r);
    return J ? Math.abs(determinant(J)) < 1e-8 : false;
  });
  return { roots, singular };
}

const byOrder = (a, b) => {
  const pri = ['x', 'y', 'z'];
  const ia = pri.indexOf(a), ib = pri.indexOf(b);
  if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  return a.localeCompare(b);
};

function solveEquations(nodes, env, label) {
  const eqs = nodes.map((nd) => ({ t: 'bin', op: '-', a: nd.a, b: nd.b }));
  const free = new Set();
  for (const e of eqs) for (const v of freeVars(e)) if (!env.has(v)) free.add(v);
  const names = [...free].sort(byOrder);

  if (names.length === 0) {
    const ok = eqs.every((e) => Math.abs(ev(e, env)) < 1e-9);
    return `${label} → ${ok ? 'Verdadero' : 'Falso'}`;
  }
  if (names.length > MAX_VARS) throw new Error(`Máximo ${MAX_VARS} incógnitas. Dales valor con "en" (ej. en y=2)`);
  if (names.length !== nodes.length) {
    throw new Error(`Tengo ${nodes.length} ecuación(es) y ${names.length} incógnita(s). Necesito el mismo número: agrega otra ecuación o dale valor a una variable con "en".`);
  }

  const lines = [label];
  if (names.length === 1) {
    const name = names[0];
    const f = (t) => ev(eqs[0], withVar(env, name, t));
    const exact = exactUnivariate(f);
    if (exact === 'todos') return `${label}\n${name} puede ser cualquier número real.`;
    if (exact && exact.complex) {
      const imTxt = fmt(exact.im) === '1' ? 'i' : `${fmt(exact.im)}i`;
      const value = Math.abs(exact.re) < 1e-12 ? `±${imTxt}` : `${fmt(exact.re)} ± ${imTxt}`;
      return `${label}\n${name} = ${value} (raíces complejas)`;
    }
    const roots = exact || solveNumeric(eqs, names, env).roots;
    if (!roots.length) return `${label}\nNo tiene solución real.`;
    const values = roots.map((r) => (Array.isArray(r) ? r[0] : r));
    const shown = values.slice(0, MAX_SHOWN);
    shown.forEach((v, i) => lines.push(`${shown.length === 1 ? name : name + (SUB[i] || '')} = ${fmt(v)}`));
    if (values.length > MAX_SHOWN) lines.push(`… y ${values.length - MAX_SHOWN} más.`);
    return lines.join('\n');
  }

  const { roots, singular } = solveNumeric(eqs, names, env);
  if (!roots.length) return `${label}\nNo encontré una solución real.`;
  roots.slice(0, MAX_SHOWN).forEach((r, k) => {
    const pairs = names.map((nm, i) => `${nm} = ${fmt(r[i])}`).join(', ');
    lines.push(roots.length > 1 ? `Solución ${k + 1}: ${pairs}` : pairs);
  });
  if (singular) lines.push('Aviso: el sistema puede tener infinitas soluciones; mostré una.');
  return lines.join('\n');
}

// Evalúa una expresión de texto y devuelve el resultado como número (uso interno y pruebas).
export function calc(input) {
  const src = normalize(input).trim();
  if (!src || src.length > MAX_LEN) throw new Error('Expresión no válida');
  const node = parseTokens(tokenize(src));
  if (freeVars(node).size) throw new Error('Tiene variables');
  const value = ev(node, new Map());
  if (!Number.isFinite(value)) throw new Error('Resultado no válido');
  return value;
}

// Punto de entrada de /calc: expresiones, comparaciones, ecuaciones, sistemas y "en" para dar valores.
export function runMath(input) {
  const raw = String(input ?? '').trim();
  if (!raw) throw new Error('Escribe una expresión. Ej: 2x+3=7');
  if (raw.length > MAX_LEN) throw new Error('Expresión demasiado larga (máximo 200 caracteres)');
  const src = normalize(raw);
  if (!ALLOWED_RE.test(src)) throw new Error('Expresión no válida. Revisa los símbolos.');

  // "2x+y=5 en y=1": primero el lado principal, después los valores
  const env = new Map();
  let main = src;
  const m = src.match(/^(.*?)\s+en\s+(.+)$/);
  if (m) {
    main = m[1];
    for (const item of m[2].split(/[,;]/)) {
      const kv = item.match(/^\s*([a-z])\s*=\s*(.+?)\s*$/);
      if (!kv) throw new Error('Después de "en" escribe valores así: en x=3, y=2');
      env.set(kv[1], ev(parseTokens(tokenize(kv[2])), new Map()));
    }
  }

  const parts = splitTop(tokenize(main)).map((tk) => parseTokens(tk));
  const label = main.trim();

  if (parts.length > 1) {
    if (!parts.every((nd) => nd.t === 'cmp' && nd.op === '=')) {
      throw new Error('En un sistema, cada parte debe ser una ecuación con =. Ej: x+y=5; x-y=1');
    }
    return solveEquations(parts, env, label);
  }

  const node = parts[0];
  if (node.t === 'cmp' && node.op === '=') return solveEquations([node], env, label);

  const free = new Set([...freeVars(node)].filter((v) => !env.has(v)));
  if (node.t === 'cmp') {
    if (free.size) throw new Error('Las desigualdades con variables todavía no están soportadas. Usa = para resolver la ecuación.');
    const a = ev(node.a, env), b = ev(node.b, env);
    const ok = { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '!=': a !== b }[node.op];
    return `${label} → ${ok ? 'Verdadero' : 'Falso'}`;
  }
  if (free.size) {
    throw new Error(`Tiene variables (${[...free].sort(byOrder).join(', ')}). Escribe una ecuación con = para resolverla, o dales valor con "en x=3".`);
  }
  return `${label} = ${fmt(ev(node, env))}`;
}
