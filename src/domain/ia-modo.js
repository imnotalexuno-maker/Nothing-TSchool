// Modo "IA siempre": en un chat donde está activado, el bot responde a cualquier mensaje que diga "ia".
// Esa IA es libre: no decide qué materia estudiar ni qué tarea resolver.

// "ia" como palabra suelta, sin importar mayúsculas: "oye ia que hace" sí; "familia" o "gracia" no.
const PALABRA_IA = /(^|[^\p{L}\p{N}])ia(?![\p{L}\p{N}])/iu;

export const mencionaIA = (texto) => PALABRA_IA.test(texto || '');

export const IA_LIBRE = [
  'Eres una IA de conversación de propósito general para WhatsApp. Responde a lo que la persona pida o comente, en español de México.',
  'No le digas qué materia estudiar ni qué tarea resolver, y no le impongas un método de estudio.',
  'Responde breve y claro. Si la pregunta es ambigua, pregunta lo esencial.',
  'No inventes datos, fuentes ni enlaces; si no sabes algo o no puedes verificarlo, dilo.',
  'Formato de WhatsApp: usa *negrita* con un asterisco y listas con • o números. Evita tablas y encabezados Markdown.'
].join(' ');
