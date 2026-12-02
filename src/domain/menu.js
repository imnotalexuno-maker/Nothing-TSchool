// Contenido del menú de WhatsApp, por categorías. Los planes requeridos se indican junto al comando.
import { DAILY_AI, LIMITS, PLAN_NAME } from './plans.js';

export const SECTIONS = [
  { title: '📝 Tareas y estudio', lines: [
    '/tarea [indicaciones] — resuelve con texto (fotos: Pro)',
    '/explica <tema> — explícalo paso a paso',
    '/investiga <tema> — resumen con fuente de Wikipedia',
    '/quiz <tema> [n] — preguntas de repaso (Pro)',
    '/redacta <tipo> <tema> — ensayo, resumen, correo… (Pro)',
    '/resumen <texto> — resume un texto o el mensaje que respondes (Pro)',
    '/corregir <tema> + tus respuestas — nota y retroalimentación (Ultra)',
    '/estudio <DD/MM> <tema> — plan de estudio que va a tu agenda (Ultra)'
  ]},
  { title: '🧮 Matemáticas', lines: [
    '/calc <problema o expresión> — resuelve con IA y muestra el procedimiento',
    'Ej. /calc x^2-5x+6=0 · /calc rapido x+y=5; x-y=1 (sin IA)',
    '/promedio 8 9 7.5 — promedio de calificaciones (peso: 8:30)',
    '/convertir 5 km mi — longitud, masa, volumen, tiempo, datos y temperatura'
  ]},
  { title: '📅 Agenda', lines: [
    '/agenda — tus pendientes',
    '/agenda add 15/12 <texto> — agrega con fecha',
    '/agenda done <n> · /agenda del <n>',
    '/faltan 15/12 <evento> — cuenta regresiva',
    '/recordar 30 min <texto> — recordatorio (lista: /recordar lista)'
  ]},
  { title: '🎨 Stickers', lines: [
    '/sticker — foto o video a sticker (animado si es video)',
    '/sticker nombre: <pack> descripción: <autor>'
  ]},
  { title: '🧰 Utilidades', lines: [
    '/ia <pregunta> — pregunta libre a la IA (Pro y Ultra recuerdan mensajes)',
    '/traducir <de> <a> <texto> — traducción',
    '/hora [zona] — fecha y hora',
    '/nivel <primaria|secundaria|bachillerato|universidad>',
    '/perfil — tu plan, suscripción, uso y estadísticas',
    '/info — información, planes, novedades y datos técnicos',
    '/ping — comprueba que respondo'
  ]}
];

export const ADMIN_SECTION = { title: '🛡️ Administración', lines: [
  '/status — estado del bot',
  '/rank add|remove|info admin|pro|ultra <persona> [días]',
  '/perfil <número> — perfil de otra persona'
]};
export const TIP = '💡 Para una tarea con fotos: envía las fotos y luego escribe /tarea.';

function planSummary(plan) {
  const limits = LIMITS[plan];
  const ai = DAILY_AI[plan] === Infinity ? 'IA sin límite' : DAILY_AI[plan] + ' consultas de IA/día';
  const photos = limits.photos ? limits.photos + ' fotos por tarea' : 'tareas solo con texto';
  const memory = limits.memoryMessages ? limits.memoryMessages + ' mensajes de memoria en /ia' : 'sin memoria en /ia';
  return ai + ' · ' + photos + ' · ' + memory + ' · ' + limits.reminders + ' recordatorios';
}

// Texto compacto para la descripción de la imagen: todo viaja en el mismo mensaje.
export function renderMenuCaption({ version, plan, level, isAdmin, isPrincipal = false }) {
  const role = isPrincipal ? 'Propietario' : isAdmin ? 'Administrador' : 'Usuario';
  const rows = ['base', 'pro', 'ultra'].map((key) => {
    const active = key === plan ? ' ← TU PLAN' : '';
    return PLAN_NAME[key] + ': ' + planSummary(key) + active;
  });
  return [
    '🎓 NOTHING TSCHOOL · v' + version,
    'TU CUENTA',
    'Plan: ' + PLAN_NAME[plan] + ' · Rol: ' + role + ' · Nivel: ' + level,
    'PLANES Y LÍMITES',
    ...rows,
    'Consulta /perfil para tu cuenta y /info para conocer el proyecto.'
  ].join('\n');
}

// Versión de texto alternativa si el póster no está disponible.
export function renderMenu({ version, plan, level, isAdmin, isPrincipal = false }) {
  const role = isPrincipal ? 'Propietario' : isAdmin ? 'Administrador' : 'Usuario';
  const sections = isAdmin ? [...SECTIONS, ADMIN_SECTION] : SECTIONS;
  const planRows = ['base', 'pro', 'ultra'].map((key) => {
    const active = key === plan ? '  ← TU PLAN' : '';
    return '• ' + PLAN_NAME[key] + ': ' + planSummary(key) + active;
  });
  return [
    '🎓 *NOTHING TSCHOOL*',
    'v' + version + '  ·  WhatsApp Academic Assistant',
    '',
    '*TU CUENTA*',
    '• Plan: *' + PLAN_NAME[plan] + '*',
    '• Rol: ' + role,
    '• Nivel: ' + level,
    '',
    '*PLANES Y LÍMITES*',
    ...planRows,
    '',
    ...sections.flatMap((section) => ['*' + section.title + '*', ...section.lines, '']),
    TIP,
    '',
    '*CREADOR Y PROPIETARIO:* iAlex',
    '*ASISTENTES DE DESARROLLO:* ChatGPT · Claude',
    '',
    '_Consulta /perfil para ver tu suscripción y /info para conocer el proyecto._'
  ].join('\n');
}
