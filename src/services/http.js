// Cliente HTTP endurecido: solo HTTPS, solo hosts permitidos, timeout y tamaño máximo.
const ALLOWED = new Set([
  'es.wikipedia.org',
  'api.mymemory.translated.net',
  'api.openai.com',
  'api.groq.com',
  'generativelanguage.googleapis.com'
]);
const TIMEOUT_MS = 8000;
const AI_TIMEOUT_MS = 90_000; // las tareas con fotos tardan más
const UA = 'Nothing-TSchool/0.1';

function checkUrl(u) {
  if (u.protocol !== 'https:' || !ALLOWED.has(u.hostname)) throw new Error('Destino no permitido');
}

async function get(url, { accept = '*/*', maxBytes = 1_000_000 } = {}) {
  const u = new URL(url);
  checkUrl(u);

  const res = await fetch(u, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': UA, Accept: accept }
  });
  if (!ALLOWED.has(new URL(res.url || u).hostname)) throw new Error('Redirección no permitida');
  if (!res.ok) throw new Error(`La API respondió ${res.status}`);

  if (Number(res.headers.get('content-length') || 0) > maxBytes) throw new Error('Respuesta muy grande');
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new Error('Respuesta muy grande');
  return buf;
}

export const getJSON = async (url, opts) =>
  JSON.parse((await get(url, { accept: 'application/json', ...opts })).toString('utf8'));

// POST JSON (para la IA). Las cabeceras de autenticación nunca se registran.
export async function postJSON(url, body, headers = {}, timeoutMs = AI_TIMEOUT_MS) {
  const u = new URL(url);
  checkUrl(u);

  const res = await fetch(u, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA, ...headers },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  if (text.length > 2_000_000) throw new Error('Respuesta muy grande');
  if (!res.ok) {
    const err = new Error(`La API respondió ${res.status}`);
    err.status = res.status; // para dar un mensaje claro al usuario
    throw err;
  }
  return JSON.parse(text);
}
