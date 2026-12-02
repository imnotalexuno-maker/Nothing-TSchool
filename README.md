# Nothing TSchool

Bot académico de WhatsApp. Resuelve tareas con texto y fotos, calcula desde aritmética hasta sistemas de ecuaciones, explica temas, investiga con fuentes y lleva tu agenda. Corre 24/7 en Termux (Android) con comandos que empiezan con `/`.

![Versión](https://img.shields.io/github/v/tag/imnotalexuno-maker/Nothing-TSchool?label=versi%C3%B3n)
![Node](https://img.shields.io/badge/Node-%E2%89%A518-339933)
![Licencia](https://img.shields.io/badge/licencia-MIT-blue)

## Instalación

Instala Termux desde Google Play o F-Droid. Para el arranque automático, instala también Termux:Boot desde la misma fuente.

Pasos, en orden. Copia solo lo que está dentro de cada bloque.

```bash
termux-setup-storage
```

Si pregunta `(y/n)`, escribe `y` y pulsa Enter.

```bash
pkg update -y && pkg upgrade -y
```

```bash
pkg install -y git nodejs ffmpeg
```

```bash
git clone https://github.com/imnotalexuno-maker/Nothing-TSchool.git
```

```bash
cd Nothing-TSchool
```

```bash
bash install.sh
```

```bash
npm start
```

`npm start` abre un asistente: elige **1** (QR) o **2** (código de 8 dígitos), escribe tu número si eliges 2 y pulsa Enter. Después vincula el bot en WhatsApp, en **Dispositivos vinculados**.

Los avisos `npm warn allow-scripts` son normales; no son errores.

## Uso rápido

- Escribe `/tarea` y el enunciado, o envía las fotos y luego `/tarea`. También puedes poner `/tarea` en el pie de la foto.
- Elige tu nivel con `/nivel secundaria` (primaria, secundaria, bachillerato o universidad). Las explicaciones se adaptan.
- `/menu` muestra los comandos de cada plan. `/perfil` (o `/profile`) muestra tu plan, tu suscripción y tu uso. `/info` explica el bot, los planes y la privacidad.

Para usar la IA (necesaria para `/tarea`, `/explica`, `/investiga`, `/quiz`, `/redacta`, `/resumen`, `/corregir`, `/estudio`, `/ia` y `/calc`):

```bash
npm run setup:ia
```

Pega tu API key de Google AI Studio (no se ve mientras la escribes) y confirma el modelo. Por defecto usa `gemini-3.5-flash-lite`, que acepta fotos. Después aplica el cambio:

```bash
npm stop
```

```bash
npm start
```

## Actualizar

```bash
cd ~/Nothing-TSchool
```

```bash
npm run update
```

La actualización respalda tu sesión, `.env` y datos; detiene el bot; descarga la nueva versión y lo vuelve a encender. **No cierra la sesión**. Si algo falla, regresa a la versión anterior.

Si hay cambios locales en archivos del proyecto, no se actualiza. Revísalos con `git status`.

## Planes

Hay tres planes: **Basic** (gratis para todos), **Pro** y **Ultra**. El dueño asigna Pro y Ultra con `/rank`, y pueden tener fecha de vencimiento. El dueño y los admins tienen Ultra.

| | Basic | Pro | Ultra |
|---|---|---|---|
| Consultas de IA al día | 10 | 60 | Sin límite |
| `/tarea` con texto | ✅ | ✅ | ✅ |
| `/tarea` con fotos | — | 4 fotos | 8 fotos |
| `/ia` con memoria (15 min) | — | 6 mensajes | 12 mensajes |
| `/quiz`, `/redacta`, `/resumen` | — | ✅ | ✅ |
| `/corregir`, `/estudio` | — | — | ✅ |
| Recordatorios activos | 3 | 20 | 100 |

Las consultas de IA que fallan no cuentan contra tu límite.

`/menu` muestra todos los comandos por categoría. Los de Pro y Ultra llevan su plan entre paréntesis. `/info` tiene los límites completos.

## Comandos

**🟢 Basic (para todos)**

| Comando | Descripción |
|---|---|
| `/tarea [indicaciones]` | Resuelve una tarea con texto. Con fotos: Pro y Ultra |
| `/explica <tema>` | Idea principal, ejemplo y error común |
| `/investiga <tema>` | Resumen con fuente de Wikipedia (también `/investigar`) |
| `/ia <pregunta>` | Pregunta libre a la IA. `/ia borrar` olvida la charla |
| `/calc <problema>` | Resuelve con IA y muestra el procedimiento. Sin IA y al instante: `/calc rapido <expresión>` |
| `/promedio 8 9 7.5` | Promedio de calificaciones de 0 a 10. Con peso: `/promedio 8:30 9:20` |
| `/convertir 5 km mi` | Convierte longitud, masa, volumen, tiempo, datos y temperatura (`100 C F`) |
| `/faltan 15/12 Examen` | Cuenta regresiva a un examen o entrega |
| `/recordar 30 min estudiar` | Recordatorio en 24 horas como máximo. `/recordar lista` y `/recordar borrar <id>` |
| `/agenda` · `/agenda add 15/12 <texto>` · `/agenda done <n>` · `/agenda del <n>` | Tus tareas con fecha |
| `/sticker` | Foto o video a sticker (el video se vuelve animado, máx. 8 s). Con `nombre:` y `descripción:` |
| `/nivel primaria\|secundaria\|bachillerato\|universidad` | Tu nivel educativo: ajusta las explicaciones |
| `/traducir <de> <a> <texto>` | Traducción (`/traducir es en Hola`) |
| `/hora [zona]` | Fecha y hora (`/hora America/Bogota`) |
| `/perfil` (`/profile`) | Tu plan, tu suscripción, tu uso y tus estadísticas |
| `/info` | Qué es el bot, planes, novedades y privacidad |
| `/menu` (`/ayuda`) | Lista de comandos por categoría |
| `/ping` | Comprueba que el bot responde |

**🔵 Pro** (incluye todo lo de Basic)

| Comando | Descripción |
|---|---|
| `/tarea` con fotos | Hasta 4 fotos: envíalas y luego escribe `/tarea`, o pon `/tarea` en el pie de una foto |
| `/quiz <tema> [n]` | Preguntas de opción múltiple con respuestas, de 3 a 8 |
| `/redacta <tipo> <tema>` | `ensayo`, `resumen`, `introduccion`, `conclusion` o `correo` |
| `/resumen <texto>` | Resume un texto, o el mensaje al que respondes con `/resumen` |
| `/ia` con memoria | `/ia` recuerda la charla de los últimos 15 minutos |

**🟣 Ultra** (incluye todo lo de Pro)

| Comando | Descripción |
|---|---|
| `/corregir [tema]` + tus respuestas | Corrige cada respuesta con nota y te dice qué mejorar. Puedes pegar las respuestas en líneas o responder a un mensaje |
| `/estudio 15/12 <tema>` | Plan de estudio hasta esa fecha. Las sesiones se agregan a tu agenda |

**🛡️ Admin (dueño y admins)**

| Comando | Descripción |
|---|---|
| `/perfil <número>` | Perfil y suscripción de otra persona. Se registra en `logs/admin.log` |
| `/rank add\|remove\|info admin\|pro\|ultra <persona> [días]` | Roles y suscripciones. Con días, la suscripción vence (`/rank add pro @persona 30`). Solo el dueño da o quita `admin` |
| `/status` | Estado del bot |

**Calculadora**

| Ejemplo | Resultado |
|---|---|
| `/calc 2x+3=7` | Resuelve con procedimiento |
| `/calc ¿cuántos litros caben en un tanque de 2 m × 3 m × 0.5 m?` | Problemas escritos: la IA los resuelve |
| `/calc rapido sin(30°)` | Calculadora sin IA: `√`, `π`, `÷`, `%`, `^`, `!`, logaritmos, `C(5,2)`, sistemas, derivadas e integrales |
| `/calc rapido x+y=5; x-y=1` | Sistemas de hasta 3 incógnitas |

El dueño es la cuenta vinculada al bot. Cada cambio de rol queda registrado en `logs/roles.log`.

## Control del bot

```bash
npm run status
```

```bash
npm stop
```

```bash
npm start
```

Los registros quedan en `logs/bot.log`. Quita la optimización de batería de Termux y Termux:Boot en Android para que no se cierren.

## Problemas comunes

| Mensaje | Solución |
|---|---|
| `git clone` dice que la carpeta ya existe | Ya lo clonaste. Usa `cd ~/Nothing-TSchool` y luego `npm run update` |
| `bash install.sh` dice que falta algo | Instala lo indicado con `pkg install -y git nodejs ffmpeg` |
| `/sticker` dice que falta ffmpeg | Ejecuta `pkg install -y ffmpeg` |
| `npm install` falla | Ejecuta `pkg install -y python make clang` y repite `bash install.sh` |
| `npm run update` dice que hay cambios locales | Revisa con `git status`. No edites archivos del proyecto |
| `npm start` pide vincular otra vez | Se cerró la sesión en WhatsApp. Ejecuta `rm -rf session` y luego `npm start` |
| `/tarea` dice que la IA no está configurada | Ejecuta `npm run setup:ia` |
| `/tarea` no responde con fotos | Revisa que tu plan sea Pro o Ultra y que el modelo acepte imágenes. Las fotos deben pesar menos de 4 MB |
| `/tarea` dice que llegaste a tu límite de IA | Tu plan tiene un máximo diario. Revísalo con `/perfil`. Las consultas que fallan no cuentan |
| La IA responde "modelo no disponible" o 404 | Ejecuta `npm run setup:ia` y usa el modelo recomendado (`gemini-3.5-flash-lite`) |
| `/perfil <número>` dice que es solo para admins | Esa vista es del dueño y los admins. Tu propio perfil siempre está disponible con `/perfil` |
| Un recordatorio no llegó | El bot debe estar conectado a la hora indicada. Revisa con `/recordar lista` |
| El bot no arranca solo al reiniciar | Instala Termux:Boot desde la misma fuente que Termux y ábrelo una vez |
| La terminal no responde | Pulsa `Ctrl + C` y repite el comando |

## Documentación

- [Registro de cambios](CHANGELOG.md)
- [Seguridad](SECURITY.md)
- [Contribuir](CONTRIBUTING.md)

## Licencia

[MIT](LICENSE)
