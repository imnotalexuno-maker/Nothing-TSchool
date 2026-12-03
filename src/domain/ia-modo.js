// Modo "IA siempre" por chat. Tres estados:
//   off:     el bot no responde por su cuenta.
//   palabra: responde cuando alguien dice la palabra del chat: "ia" o el apodo que se haya puesto.
//   todo:    responde a todos los mensajes del chat (solo en chats privados).
// La IA de este modo es libre: no decide qué materia estudiar ni qué tarea resolver.

export const PALABRA_DEFECTO = 'ia';
const RESERVADAS = ['always', 'true', 'false', 'null', 'then', PALABRA_DEFECTO];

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

export const IA_LIBRE = [
  'Eres una IA de conversación de propósito general para WhatsApp. Responde a lo que la persona pida o comente, en español de México.',
  'No le digas qué materia estudiar ni qué tarea resolver, y no le impongas un método de estudio.',
  'Responde breve y claro. Si la pregunta es ambigua, pregunta lo esencial.',
  'No inventes datos, fuentes ni enlaces; si no sabes algo o no puedes verificarlo, dilo.',
  'Formato de WhatsApp: usa *negrita* con un asterisco y listas con • o números. Evita tablas y encabezados Markdown.'
].join(' ');
