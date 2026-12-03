## [0.5.1] - 2026-12-03

### Corregido
- Reintento automático con Gemini 3.8 Flash cuando Gemini 4 Hydrogen devuelve errores temporales HTTP 500, 502, 503 o 504.
- No se reintenta ante errores de API key, permisos, modelo inexistente o cuota.
- Diagnóstico local de proveedor con estado HTTP y modelo, sin registrar API keys ni contenido de mensajes.
- Añadida prueba unitaria de la política de fallback.

# Registro de cambios

Todas las versiones notables de Nothing TSchool se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [0.5.0] - 2026-12-03

### Añadido
- Prefijo contextual: `#` en chats privados y `/` en grupos.
- `#ia always true but private`: activa respuestas automáticas a mensajes normales exclusivamente en ese chat privado.
- `#ia always false` y `#ia always status`: desactiva y consulta el modo automático.
- Menú adaptativo: los comandos se muestran con el prefijo correcto según el tipo de conversación.
- Pruebas unitarias para prefijos y validación del modo automático.

### Seguridad y compatibilidad
- Los comandos privados y grupales quedan separados por prefijo para reducir ejecuciones accidentales en el contexto equivocado.
- Los grupos conservan el prefijo `/`, el control administrativo y el modo de respuesta por palabra.
- La memoria sigue siendo opcional, local y separada por chat; no se activa automáticamente.

### IA y actualidad
- Se conserva Gemini Interactions con contexto dinámico de fecha/hora, búsqueda web integrada cuando la consulta requiere actualidad, y el comando independiente `/noticias`.
- Modelo predeterminado `gemini-4-hydrogen`; se mantiene seleccionable desde `npm run setup:ia`.

### Rendimiento
- Se mantiene el control de frecuencia, cuotas por plan, límites de contexto y almacenamiento local acotado.

## [0.4.76] - 2026-12-03

### Añadido
- Migración de Gemini a la API nativa Interactions (/v1beta/interactions), con historial stateless y store=false.
- Contexto automático de fecha y hora actual en la zona BOT_TZ (por defecto America/Mexico_City).
- /calendario [MM/AAAA]: vista mensual conectada con las entregas pendientes de la agenda personal.
- /noticias <tema> [24h|7d|30d]: consulta titulares recientes de GDELT con enlaces directos y fechas disponibles.
- Configurador con selección de Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 4 Carbon, Gemini 3.8 Flash y Gemini 3.5 Flash-Lite; distingue modelos que requieren facturación.

### Mejorado
- Modelo predeterminado actualizado a gemini-4-hydrogen; alternativa equilibrada gemini-3.8-flash.
- Se mantiene compatibilidad con proveedores externos que usan chat completions de OpenAI.
- Cliente HTTP con lista de hosts permitidos y soporte GDELT.

### Privacidad y límites
- Las interacciones Gemini se envían con store=false; el historial se mantiene localmente.
- La búsqueda devuelve titulares, dominios y enlaces; no equivale a leer ni verificar el contenido completo de cada artículo.

### Validación
- Añadidas pruebas para el contexto temporal, extracción de respuestas y selección del mes del calendario.

## [0.4.75] - 2026-12-03

### Añadido
- Sistema de memoria conversacional persistente por JID de WhatsApp, independiente para cada chat privado y grupo.
- Registro JSONL local de mensajes de texto y captions con permisos restrictivos; sobrevive reinicios de Termux y no requiere servicios externos ni dependencias nativas.
- Recuperación híbrida ligera: últimos mensajes más coincidencias léxicas de mensajes anteriores, con límite de contexto para no enviar todo el archivo a Gemini.
- `/ia memoria on|off|status|clear`: activación explícita, estado, pausa del registro y borrado. En grupos, solo admins pueden administrar la memoria compartida.
- La memoria persistente funciona en modo académico y en modo libre (`/ia always`); se mantiene el historial temporal por plan cuando la memoria persistente está desactivada.

### Seguridad y límites
- La memoria está desactivada por defecto y requiere activación explícita. Al activarla en un grupo, se informa que se registrarán mensajes de texto de sus participantes.
- Los datos se aíslan por JID y se guardan localmente en `data/memory/`; cada archivo de conversación tiene un límite de 20 MB.
- Las imágenes sin caption, audios y otros medios binarios no se archivan en esta versión.

### Cambiado
- Versión del proyecto: `0.4.75`.

## [0.4.70] - 2026-12-02

### Cambiado
- `/ia behavior` ya no tiene un límite artificial de 400 caracteres. El texto personalizado se guarda completo; siguen aplicando los límites técnicos de WhatsApp y del proveedor de IA.
- La versión del proyecto se actualiza a `0.4.70`.

## [0.4.69] - 2026-12-02

### Añadido
- `/ia behavior <cómo responder>`: personaliza cómo responde la IA de los modos "always" en ese chat (máximo 400 caracteres). `/ia behavior` muestra el actual y `/ia behavior reset` vuelve al normal. En grupos, solo el dueño o un admin lo cambia.

### Cambiado
- `/ia always null` responde como persona normal: breve, cercana y sin listas. Si preguntan directamente si es una IA, lo dice.

## [0.4.68] - 2026-12-02

### Añadido
- `/ia always true then <apodo>`: en ese chat, el bot responde al apodo en vez de "ia" (p. ej. `/ia always true then ayuda` y luego "oye ayuda con esto").
- `/ia always null`: en un chat privado, el bot responde a todos los mensajes sin necesitar "ia" ni apodo. En grupos no está permitido.

### Cambiado
- `/ia always true` conserva el apodo que ya tenga; `/ia always false` apaga el modo sin borrarlo.

## [0.4.67] - 2026-12-02

### Añadido
- `/ia always true`: en ese chat, el bot responde a cualquier mensaje que diga "ia" (p. ej. "oye ia que hace..."), sin escribir `/ia`. La IA de este modo es libre: no decide la materia ni la tarea, y no usa el tutor ni el nivel.
- `/ia always false`: desactiva el modo. En grupos, solo el dueño o un admin puede activarlo.

## [0.4.66] - 2026-12-02

### Añadido
- La IA conoce los títulos oficiales de CONALITEG de tu nivel (primaria o secundaria) cuando la pregunta menciona un libro, página, lección o capítulo. Solo títulos y grados: sin enlaces ni contenido.

### Notas
- La IA sigue sin leer el contenido de los libros. Para eso hacen falta los PDFs en el equipo del bot.

## [0.4.65] - 2026-12-02

### Añadido
- `/libros [nivel] [grado]`: libros de texto oficiales de CONALITEG (ciclo 2026-2027) con enlace al lector. Primaria: 39 libros. Secundaria: 23. Ej.: `/libros primaria 3`.
- Región México: cada consulta de IA usa el sistema educativo de la SEP como referencia y precios en pesos mexicanos.

### Cambiado
- La IA no finge leer los libros: si preguntan qué dice un libro o una página, lo dice y sugiere revisarlo con `/libros`.
- El menú muestra la región en la sección de tu cuenta.

### Notas
- `/libros` solo da enlaces. El bot no descarga ni lee el contenido de los libros, así que todavía no busca dentro de ellos.
- Bachillerato y universidad: no encontré libros de texto oficiales de gobierno. Esos niveles siguen respondiendo solo con IA.

## [0.4.61] - 2026-12-02

### Cambiado
- `/menu` vuelve a organizarse por categorías: Tareas y estudio, Matemáticas, Agenda, Stickers y Utilidades. Los comandos de Pro y Ultra llevan su plan entre paréntesis.
- La sección Admin solo la ven el dueño y los admins.

## [0.4.60] - 2026-12-02

### Añadido
- Planes **Basic**, **Pro** y **Ultra** con límites claros (`src/domain/plans.js`). `/menu` muestra una sección por plan, con un 🔒 en lo que tu plan no incluye.
- Suscripciones con vencimiento: `/rank add pro @persona 30` (30 días). `/rank info` muestra cuándo vence cada rol.
- `/perfil <número>`: los admins ven el perfil y la suscripción de otra persona. Cada consulta queda en `logs/admin.log`.
- `/perfil` muestra su plan, lo que incluye, de dónde viene la suscripción y cuándo vence.
- `/resumen` (Pro): resume un texto o el mensaje al que respondes.
- `/corregir` (Ultra): corrige tus respuestas con nota y retroalimentación.
- `/estudio <DD/MM> <tema>` (Ultra): plan de estudio hasta una fecha. Las sesiones se agregan a tu agenda.
- `/promedio`: promedio de calificaciones de 0 a 10, con peso opcional.
- `/convertir`: longitud, masa, volumen, tiempo, datos y temperatura.
- `/faltan <DD/MM> <evento>`: cuenta regresiva a un examen o entrega.
- `/recordar <tiempo> <texto>`: recordatorios (hasta 24 h). Se guardan en `data/reminders.json` y sobreviven reinicios.
- `/ia` recuerda la charla de los últimos 15 minutos en Pro y Ultra. `/ia borrar` la olvida.
- `/calc` resuelve con IA y muestra el procedimiento, verificado con la calculadora. `/calc rapido` usa solo la calculadora.
- Alias `/ayuda` para `/menu`.

### Cambiado
- El plan Base se llama **Basic**.
- `/tarea` con fotos: 4 en Pro y 8 en Ultra.
- La IA da mensajes claros cuando falla (modelo no disponible, API key inválida, tiempo agotado, saturación).
- Las consultas de IA que fallan no cuentan contra el límite diario.
- Las respuestas siguen reglas de formato para WhatsApp. `/calc` y `/tarea` usan temperatura baja para ser más exactas.
- `npm run setup:ia` propone `gemini-3.5-flash-lite` (el anterior, `gemini-2.5-flash`, ya no está disponible para cuentas nuevas).
- Los comandos de IA cobran la consulta solo cuando la van a usar.

## [0.4.15] - 2026-12-01

### Añadido
- `/info`: qué es el bot, novedades, funciones, planes, arquitectura, tecnología y privacidad.
- `/profile` como alias de `/perfil`.

### Cambiado
- `/perfil` muestra tu plan, tus roles, tu nivel, desde cuándo estás, comandos usados, consultas de IA (hoy y en total), stickers creados y tu agenda (pendientes y hechas).
- Nuevo sistema de versiones: esta versión es `0.4.15` (antes `0.2.0`, `0.3.0`, `0.4.0`…).
- Código reorganizado en `src/`: `core` (manejador, permisos, texto), `services` (IA, descargas, stickers, HTTP), `domain` (reglas puras), `store` (datos) y `commands` (un archivo por comando).
- El setup de la API key de IA ya no oculta lo que escribes: la clave se ve en pantalla y no se congela.

### Eliminado
- `/sticker-with-audio`. Se quita del menú, de la documentación y del código.

## [0.4.1] - 2026-12-01

### Cambiado
- `npm run setup:ia` configura Gemini directamente, sin menú. La API key no se muestra mientras la escribes.

## [0.4.0] - 2026-12-01

### Añadido
- `npm run setup:ia` con la API key y el modelo de Gemini. La API key no se muestra mientras la escribes.
- `/sticker-with-audio modo: video`: clip MP4 de 8 s con sonido, en un solo mensaje.

### Cambiado
- Los hosts de IA permitidos incluyen `generativelanguage.googleapis.com`.

## [0.3.0] - 2026-12-01

### Añadido
- `/sticker`: foto o video a sticker. El video se vuelve sticker animado (máx. 8 s). Opciones `nombre:` y `descripción:` (o `Pack | Autor`).
- `/sticker-with-audio` (alias `/sticker-audio`): sticker animado del video y su audio como nota de voz. WhatsApp no permite sonido en los stickers.
- `/menu` rediseñado: plan y nivel arriba, secciones por tema y banner en video.
- `/ping`, ahora listado en el menú.

### Cambiado
- `ffmpeg` vuelve a ser requisito (`pkg install -y git nodejs ffmpeg`).

## [0.2.0] - 2026-12-01

### Añadido
- `/calc` con motor académico: variables, ecuaciones de una incógnita (incluidas cuadráticas y complejas), sistemas de hasta 3 incógnitas, `√`, `π`, `÷`, `•`, `%`, `!`, `°`, `²`, `³`, logaritmos, trigonometría, `C`, `P`, `gcd`, `lcm`, derivadas, integrales, sumatorias y valores con `en`.
- Roles y planes: Base, Pro y Ultra. `/rank add|remove|info admin|pro|ultra`. Ultra prevalece sobre Pro.
- Límites diarios de IA por plan (10, 60 y sin límite) y `/perfil` para verlos.
- Niveles educativos con `/nivel`: primaria, secundaria, bachillerato y universidad. Las respuestas de IA se adaptan.
- `/investigar` como alias de `/investiga`. Si el título exacto no existe, busca en Wikipedia.

### Cambiado
- `/tarea` con fotos y `/quiz`, `/redacta` son de plan Pro.
- Los admins se guardan en `admin` (antes `admins`). La versión anterior se migra sola.
- El anti-spam general permite 8 comandos cada 10 segundos.

## [0.1.0] - 2026-12-01

### Añadido
- `/tarea`: resuelve tareas con texto, fotos o ambos. Las fotos enviadas antes (hasta 3 minutos) se usan con el comando; también funciona en el pie de la foto o citándola.
- `/explica`, `/investiga` (resumen con fuente de Wikipedia), `/quiz` y `/redacta`.
- `/agenda`: pendientes con fecha, marcar como hechas y borrar.
- `/ia` con cualquier API compatible con OpenAI. Límite de 6 consultas por minuto por usuario.
- `/menu`, `/calc`, `/traducir`, `/hora`, `/status`, `/rank`.
- Arranque 24/7 con `watchdog.js`, asistente de vinculación en `npm start` y actualización sin cerrar sesión con `npm run update`.
- Pruebas (`npm test`), revisión de sintaxis (`npm run check`) y CI en GitHub Actions.
