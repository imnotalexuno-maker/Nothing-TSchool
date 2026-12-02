// Contenido del menú de WhatsApp, por categorías. "(Pro)" y "(Ultra)" indican el plan que lo necesita;
// los demás son de Basic. Si agregas un comando, agrégalo aquí: test/menu.test.js avisa si falta.
import { PLAN_NAME } from './plans.js';

export const SECTIONS = [
  {
    title: '📝 Tareas y estudio',
    lines: [
      '/tarea [indicaciones] — resuelve con texto (fotos: Pro)',
      '/explica <tema> — explícalo paso a paso',
      '/investiga <tema> — resumen con fuente de Wikipedia',
      '/quiz <tema> [n] — preguntas de repaso (Pro)',
      '/redacta <tipo> <tema> — ensayo, resumen, correo… (Pro)',
      '/resumen <texto> — resume un texto o el mensaje que respondes (Pro)',
      '/corregir <tema> + tus respuestas — nota y retroalimentación (Ultra)',
      '/estudio <DD/MM> <tema> — plan de estudio que va a tu agenda (Ultra)'
    ]
  },
  {
    title: '🧮 Matemáticas',
    lines: [
      '/calc <problema o expresión> — resuelve con IA y muestra el procedimiento',
      '   ej. /calc x^2-5x+6=0 · /calc rapido x+y=5; x-y=1 (sin IA)',
      '/promedio 8 9 7.5 — promedio de calificaciones (peso: 8:30)',
      '/convertir 5 km mi — longitud, masa, volumen, tiempo, datos y temperatura'
    ]
  },
  {
    title: '📅 Agenda',
    lines: [
      '/agenda — tus pendientes',
      '/agenda add 15/12 <texto> — agrega con fecha',
      '/agenda done <n> · /agenda del <n>',
      '/faltan 15/12 <evento> — cuenta regresiva',
      '/recordar 30 min <texto> — recordatorio (lista: /recordar lista)'
    ]
  },
  {
    title: '🎨 Stickers',
    lines: [
      '/sticker — foto o video a sticker (animado si es video)',
      '/sticker nombre: <pack> descripción: <autor>'
    ]
  },
  {
    title: '🧰 Utilidades',
    lines: [
      '/ia <pregunta> — pregunta libre a la IA (Pro: recuerda la charla)',
      '/traducir <de> <a> <texto> — traducción',
      '/hora [zona] — fecha y hora',
      '/nivel <primaria|secundaria|bachillerato|universidad>',
      '/perfil — tu plan, tu suscripción, tu uso y tus estadísticas',
      '/info — qué es el bot, planes, novedades y datos técnicos',
      '/ping — comprueba que respondo'
    ]
  }
];

// Solo lo ven el dueño y los admins.
export const ADMIN_SECTION = {
  title: '👑 Admin',
  lines: [
    '/status — estado del bot',
    '/rank add|remove|info admin|pro|ultra <persona> [días]',
    '/perfil <número> — perfil de otra persona'
  ]
};

export const TIP = '💡 Para una tarea con fotos: envía las fotos y luego escribe /tarea.';

// Devuelve { head, body }. El encabezado sirve de pie del banner; el cuerpo es el menú completo.
export function renderMenu({ version, plan, level, isAdmin }) {
  const head = `🎓 *Nothing TSchool*\nv${version} · Plan ${PLAN_NAME[plan]} · Nivel ${level}`;
  const sections = isAdmin ? [...SECTIONS, ADMIN_SECTION] : SECTIONS;
  const body = [
    '━━━━━━━━━━━━━━━━━━━━',
    '',
    ...sections.flatMap((s) => [`*${s.title}*`, ...s.lines, '']),
    TIP
  ].join('\n');
  return { head, body };
}
