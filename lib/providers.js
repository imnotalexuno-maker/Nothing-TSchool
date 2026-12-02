// Servicios de IA que el asistente de "npm run setup:ia" ofrece. Todos hablan el formato de OpenAI.
// Cada host debe estar en la lista permitida de lib/http.js.
export const PROVIDERS = {
  1: {
    name: 'OpenAI',
    base: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    hint: 'OpenAI: gpt-4o-mini acepta imágenes.'
  },
  2: {
    name: 'Groq',
    base: 'https://api.groq.com/openai/v1',
    model: '',
    hint: 'Groq: escribe el nombre de un modelo que acepte imágenes (lo ves en la consola de Groq).'
  },
  3: {
    name: 'Gemini (Google)',
    base: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    hint: 'Gemini: acepta imágenes en el modelo por defecto.'
  }
};
