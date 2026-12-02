# Seguridad

## Reportar una vulnerabilidad

Repórtala de forma privada con los [avisos de seguridad de GitHub](https://github.com/imnotalexuno-maker/Nothing-TSchool/security/advisories/new). No abras un issue público con detalles.

## Qué se envía a servicios externos

| Servicio | Qué recibe | Cuándo |
|---|---|---|
| API de IA (Gemini) | Texto del comando, la charla reciente de `/ia` (Pro y Ultra) y, en `/tarea`, las fotos que enviaste | Solo al usar `/tarea`, `/explica`, `/investiga`, `/quiz`, `/redacta`, `/resumen`, `/corregir`, `/estudio`, `/calc` o `/ia` |
| Wikipedia (es.wikipedia.org) | El tema de `/investiga` | Solo al usar `/investiga` |
| MyMemory | El texto de `/traducir` | Solo al usar `/traducir` |

Los videos e imágenes para stickers se convierten con ffmpeg en una carpeta temporal que se borra al terminar. Las fotos no se guardan en disco: se descargan, se envían a la IA y se descartan. El buzón de fotos vive en memoria y caduca en 3 minutos.

## Qué se guarda en tu Termux

| Ruta | Contenido | Permisos |
|---|---|---|
| `session/` | Sesión de WhatsApp | 700 |
| `.env` | Número del bot, método de vinculación y API key | 600 |
| `data/agenda.json` | Tareas de la agenda, por número | 600 |
| `data/config.json` | Roles: admin, Pro y Ultra (listas de números) y fecha de vencimiento de cada rol | 600 |
| `data/users.json` | Perfil por número: nivel, primer y última vez, contadores de comandos, IA y stickers, y consultas de IA del día | 600 |
| `data/reminders.json` | Recordatorios pendientes: número, chat, hora y texto. Se borran al enviarse | 600 |
| `logs/roles.log` | Altas y bajas de roles y vencimientos (fecha, rol, quién y a quién) | 600 |
| `logs/admin.log` | Perfiles de otras personas que un admin consultó (fecha, quién y a quién) | 600 |
| `logs/bot.log` | Registro de arranque y errores, con rotación | — |

Nunca guardes la API key en el código ni en el README. El proyecto la lee de `.env`, que está en `.gitignore`.

## Medidas incluidas

- Solo HTTPS y solo hosts de una lista permitida (`src/services/http.js`). Las redirecciones a otros hosts se bloquean.
- Límites de tiempo y de tamaño en cada descarga y respuesta. Las fotos se limitan a 4 MB.
- Anti-spam por usuario y límite propio para la IA.
- La calculadora no usa `eval`: analiza la expresión a mano.
- Solo el dueño (la cuenta vinculada) da o quita el rol admin. Los admins gestionan Pro y Ultra.
- Límite diario de consultas de IA por plan, además del límite por minuto.
- La charla de `/ia` y las fotos del buzón de `/tarea` viven solo en memoria y caducan. No se escriben en disco.
- Cada vez que un admin consulta el perfil de otra persona, queda registrado en `logs/admin.log`.
- Las consultas de IA que fallan no se cobran.

## Riesgo de cuenta

El proyecto usa una librería no oficial de WhatsApp (Baileys). WhatsApp puede bloquear cuentas que automatizan mensajes. Usa un número dedicado para el bot.

## Versiones con soporte

Solo la última versión publicada recibe correcciones de seguridad.
