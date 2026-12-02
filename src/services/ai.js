// IA: cualquier API compatible con OpenAI que acepte imágenes (OpenAI, Groq con modelo de visión, etc.).
// La configura el dueño con `npm run setup:ia`.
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

// Estilo de respuesta: natural, como un buen tutor por WhatsApp. Sin relleno ni tono robótico.
export const TUTOR = [
  'Eres un tutor paciente que responde por WhatsApp, en español de México.',
  'Escribe como persona: frases cortas, tono cercano, sin rodeos ni frases de relleno.',
  'Usa formato ligero de WhatsApp: *negritas* para lo importante y listas cortas solo cuando ayuden.',
  'Si algo de la imagen o del enunciado no se lee o falta un dato, dilo y di qué supones.',
  'Nunca inventes fuentes, citas ni datos. Si no estás seguro, dilo.',
  'Si parece un examen en curso, da pistas y explica el método en lugar de solo el resultado.'
].join(' ');

// messages: texto + imágenes opcionales ({ mime, b64 }).
export async function askAI({ system = TUTOR, level, text, images = [], maxTokens = 900, timeoutMs }) {
  const { key, base, model } = aiConfig();
  const systemText = [system, levelPrompt(level)].filter(Boolean).join(' ');
  const userContent = images.length
    ? [
        { type: 'text', text },
        ...images.map((img) => ({
          type: 'image_url',
          image_url: { url: `data:${img.mime};base64,${img.b64}` }
        }))
      ]
    : text;

  const res = await postJSON(
    `${base}/chat/completions`,
    {
      model,
      max_tokens: maxTokens,
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemText },
        { role: 'user', content: userContent }
      ]
    },
    { Authorization: `Bearer ${key}` },
    timeoutMs
  );
  return String(res.choices?.[0]?.message?.content || '').trim() || 'No pude generar respuesta. Intenta de nuevo.';
}
