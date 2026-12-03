// Modo "IA siempre" por chat. Tres estados:
//   off:     el bot no responde por su cuenta.
//   palabra: responde cuando alguien dice la palabra del chat: "ia" o el apodo que se haya puesto.
//   todo:    responde a todos los mensajes del chat (solo en chats privados).
// La IA de este modo es libre: no decide qué materia estudiar ni qué tarea resolver.

export const PALABRA_DEFECTO = 'ia';

/**
 * Interpreta /ia always (grupos) o #ia always (privado).
 * true but private activa respuestas a todos los mensajes solo en chats privados.
 */
export function parseAlwaysMode(args = [], isGroup = false) {
  const [, rawOption, rawConnector, rawValue] = args;
  const option = String(rawOption || '').toLowerCase();
  const connector = String(rawConnector || '').toLowerCase();
  const value = String(rawValue || '').toLowerCase();
  if (option === 'status') return { action: 'status' };
  if (!['true', 'null', 'false'].includes(option)) return { error: 'usage' };

  const privateScope = connector === 'but' && value === 'private';
  if (privateScope && (args.length !== 4 || option !== 'true' || isGroup)) return { error: 'private-only' };

  const hasConnector = rawConnector !== undefined && !privateScope;
  if (hasConnector && (option !== 'true' || connector !== 'then')) return { error: 'usage' };

  let apodo = null;
  if (hasConnector) {
    apodo = validarApodo(rawValue);
    if (!apodo) return { error: 'nickname' };
  }
  if (isGroup && option === 'null') return { error: 'group-all' };

  return {
    mode: option === 'false' ? 'off' : (option === 'null' || privateScope) ? 'todo' : 'palabra',
    apodo
  };
}

const RESERVADAS = ['always', 'true', 'false', 'null', 'then', 'behavior', 'reset', PALABRA_DEFECTO];

// Apodo: una sola palabra de 2 a 20 letras o números. Devuelve el apodo en minúsculas o null si no sirve.
export function validarApodo(texto) {
  if (typeof texto !== 'string') return null;
  const apodo = texto.trim().toLowerCase();
  if (!/^[\p{L}\p{N}]{2,20}$/u.test(apodo) || RESERVADAS.includes(apodo)) return null;
  return apodo;
}

// La palabra aparece suelta en el texto: "oye ayuda" sí; "familia" no tiene "ia" como palabra.
export function mencionaPalabra(texto, palabra) {
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])${palabra}(?![\\p{L}\\p{N}])`, 'iu');
  return re.test(texto || '');
}

// ¿Responde el bot a este mensaje? modo: { modo, apodo }, como lo guarda el chat.
export function debeResponder(modo, texto) {
  if (!modo || modo.modo === 'off' || !texto?.trim()) return false;
  if (modo.modo === 'todo') return true;
  return mencionaPalabra(texto, modo.apodo || PALABRA_DEFECTO);
}

// Texto del comportamiento: espacios limpios. Vacío si no hay nada.
export const normalizarComportamiento = (texto) => String(texto || '').replace(/\s+/g, ' ').trim();

// Reglas que siempre van, aunque el comportamiento sea personalizado.
const REGLAS_BASE = [
  'No inventes datos, fuentes ni enlaces; si no sabes algo o no puedes verificarlo, dilo.',
  'Formato de WhatsApp: usa *negrita* con un asterisco y listas con • o números. Evita tablas y encabezados Markdown.'
].join(' ');

// Estilo por defecto de "ia always true": asistente general.
const ESTILO_ASISTENTE =
  'Eres una IA de conversación de propósito general para WhatsApp. Responde a lo que la persona pida o comente, en español de México. ' +
  'No le digas qué materia estudiar ni qué tarea resolver, y no le impongas un método de estudio. ' +
  'Responde breve y claro. Si la pregunta es ambigua, pregunta lo esencial.';

// Estilo por defecto de "ia always null": conversación de persona normal.
const ESTILO_PERSONA =
  'Conversa como una persona normal de WhatsApp: natural, cercana y breve, en español de México. ' +
  'Responde en uno o dos mensajes cortos, sin listas ni encabezados salvo que lo pidan. ' +
  'Escribe como en WhatsApp: frases cortas, sin repetir la pregunta y sin empezar con "¡Claro!" ni "Por supuesto". Un emoji de vez en cuando está bien. ' +
  'Si te saludan, saluda corto y pregunta algo sencillo. Si te cuentan algo, reacciona a eso antes de aconsejar. ' +
  'No hables de tareas ni de qué estudiar, a menos que la persona lo mencione. ' +
  'Si te preguntan directamente si eres una IA o una persona, di que eres una IA.';

// Instrucciones de la IA libre para un chat: su estilo (por defecto o el que pidió la persona) y las reglas base.
export function promptLibre({ modo, comportamiento }) {
  const estilo = comportamiento
    ? `Comportamiento que pidió la persona para este chat: ${comportamiento}.`
    : modo === 'todo'
      ? ESTILO_PERSONA
      : ESTILO_ASISTENTE;
  return `${estilo} ${REGLAS_BASE}`;
}
