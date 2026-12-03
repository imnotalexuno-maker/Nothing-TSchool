// Resumen por chat: cada cierto número de mensajes guardados, la IA actualiza un resumen corto del chat.
// Solo corre con la memoria activada. Falla en silencio: el resumen es una mejora, no una condición para responder.
import { askAI } from './ai.js';
import { getResumen, isMemoryEnabled, mensajesDesde, saveResumen, totalMensajes } from './memory.js';

export const CADA = 20; // mensajes nuevos antes de actualizar el resumen

const INSTRUCCIONES = [
  'Actualizas el resumen de un chat de WhatsApp donde un bot de estudio ayuda a una persona.',
  'Guarda solo lo útil para ayudarla mejor después: grado o nivel, materias, metas, temas en curso y cómo prefiere las respuestas.',
  'No guardes contraseñas, números de cuenta, direcciones, datos de salud ni datos que identifiquen a menores.',
  'Escribe máximo 800 caracteres, en español, en viñetas cortas. Si el resumen anterior sigue vigente, consérvalo.'
].join(' ');

// Texto que se agrega al prompt de la IA cuando hay resumen.
export const bloqueResumen = (texto) =>
  `Resumen de este chat, úsalo solo si ayuda a la respuesta y no lo repitas: ${texto}`;

// Actualiza el resumen si hay al menos CADA mensajes nuevos. Devuelve true si lo guardó.
export async function actualizarResumen(jid, ai = askAI) {
  if (!isMemoryEnabled(jid)) return false;
  const previo = getResumen(jid);
  const hasta = previo?.hasta || 0;
  const total = totalMensajes(jid);
  if (total - hasta < CADA) return false;
  const transcripcion = mensajesDesde(jid, hasta)
    .map((e) => `${e.role === 'assistant' ? 'Bot' : (e.speaker || 'Persona')}: ${e.content}`)
    .join('\n');
  const texto = await ai({
    system: INSTRUCCIONES,
    text: `Resumen anterior:\n${previo?.texto || '(ninguno)'}\n\nMensajes nuevos:\n${transcripcion}`,
    maxTokens: 400,
    temperature: 0.2
  });
  if (!texto) return false;
  saveResumen(jid, texto, total);
  return true;
}
