// IA: cualquier API compatible con OpenAI que acepte imágenes. Hoy: Google Gemini (ver `npm run setup:ia`).
import { postJSON } from './http.js';
import { levelPrompt } from '../domain/levels.js';

const DEFAULT_BASE = 'https://api.openai.com/v1';
const DEFAULT_MODEL = 'gpt-4o-mini';

export function aiConfig() {
  return {
    key: process.env.AI_API_KEY || '',
    base: (process.env.AI_BASE_URL || DEFAULT_BASE).replace(/\/+$/, ''),
    model: process.env.AI_MODEL || DEFAULT_MODEL
  };
}

export const aiEnabled = () => Boolean(aiConfig().key);

// Error con un mensaje listo para mostrar a la persona. No se cobra la consulta cuando ocurre.
export class AIError extends Error {
  constructor(userMessage, cause) {
    super(userMessage);
    this.userMessage = userMessage;
    this.cause = cause;
  }
}

// Traduce un error técnico de la API a un mensaje que la persona entiende.
export function userMessageFor(e) {
  if (e?.name === 'TimeoutError' || e?.name === 'AbortError') {
    return '⏳ La IA tardó demasiado. Intenta con un mensaje más corto o con menos fotos.';
  }
  const s = e?.status;
  if (s === 404) return '⚠️ El modelo de IA no está disponible. El dueño debe revisarlo con `npm run setup:ia`.';
  if (s === 401 || s === 403) return '⚠️ La API key de IA no es válida o no tiene permiso. El dueño debe revisarla con `npm run setup:ia`.';
  if (s === 429) return '⏳ La IA está saturada en este momento. Intenta de nuevo en un minuto.';
  if (s === 400) return '⚠️ La IA no aceptó esta consulta. Prueba con un texto más corto o con otras palabras.';
  if (s >= 500) return '⚠️ La IA no responde bien ahora. Intenta más tarde.';
  return '⚠️ No pude conectarme con la IA. Intenta de nuevo en un momento.';
}

// Reglas de estilo para WhatsApp y para cualquier respuesta del bot.
export const TUTOR = [
  'Eres un tutor paciente que responde por WhatsApp. Responde en el idioma en que te escriban (por defecto, español de México).',
  'Escribe como persona: frases cortas, tono cercano, sin relleno ni frases de cortesía vacías.',
  'Responde primero lo que se pidió; detalla después solo si ayuda.',
  'Formato de WhatsApp: *negrita* con un asterisco, _cursiva_ con guion bajo, listas con • o con números. No uses encabezados con #, tablas, LaTeX ni ** dobles.',
  'Si falta un dato en el enunciado o la imagen no se lee, dilo y di qué supones.',
  'Nunca inventes fuentes, citas, cifras ni datos. Si no estás seguro, dilo.'
].join(' ');

// messages: texto + imágenes opcionales ({ mime, b64 }). history: mensajes previos { role, content }.
export async function askAI({
  system = TUTOR,
  level,
  text,
  images = [],
  history = [],
  maxTokens = 900,
  temperature = 0.4,
  timeoutMs
}) {
  const { key, base, model } = aiConfig();
  const systemText = [system, levelPrompt(level)].filter(Boolean).join(' ');
  const userContent = images.length
    ? [
        { type: 'text', text },
        ...images.map((img) => ({ type: 'image_url', image_url: { url: `data:${img.mime};base64,${img.b64}` } }))
      ]
    : text;

  let res;
  try {
    res = await postJSON(
      `${base}/chat/completions`,
      {
        model,
        max_tokens: maxTokens,
        temperature,
        messages: [{ role: 'system', content: systemText }, ...history, { role: 'user', content: userContent }]
      },
      { Authorization: `Bearer ${key}` },
      timeoutMs
    );
  } catch (e) {
    throw new AIError(userMessageFor(e), e);
  }

  const choice = res.choices?.[0];
  const answer = String(choice?.message?.content || '').trim();
  if (!answer) throw new AIError('⚠️ La IA no devolvió respuesta. Intenta de nuevo.');
  if (choice.finish_reason === 'length') {
    return `${answer}\n\n_(Se cortó por longitud. Escribe "continúa" si quieres seguir.)_`;
  }
  return answer;
}
