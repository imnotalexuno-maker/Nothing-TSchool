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
- `/menu` muestra todos los comandos. `/perfil` muestra tu plan y tus consultas de hoy.

Para usar la IA (necesaria para `/tarea`, `/explica`, `/investiga`, `/quiz`, `/redacta` e `/ia`):

```bash
npm run setup:ia
```

Elige el servicio: **1** OpenAI, **2** Groq o **3** Gemini. Pega tu API key (no se ve mientras la escribes) y confirma el modelo. El modelo debe **aceptar imágenes**. Por defecto: `gpt-4o-mini` (OpenAI) o `gemini-2.5-flash` (Gemini). Después aplica el cambio:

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

| | Base | Pro | Ultra |
|---|---|---|---|
| Consultas de IA al día | 10 | 60 | Sin límite |
| `/tarea` con texto | ✅ | ✅ | ✅ |
| `/tarea` con fotos | — | ✅ | ✅ |
| `/quiz`, `/redacta` | — | ✅ | ✅ |

El dueño y los admins tienen plan Ultra. Ultra incluye todo lo de Pro.

## Comandos

**Tareas y estudio**

| Comando | Descripción |
|---|---|
| `/tarea [indicaciones]` | Resuelve con texto o fotos (fotos: Pro). Las fotos recientes se usan solas |
| `/explica <tema>` | Idea principal, ejemplo y error común |
| `/investiga <tema>` | Resumen con fuente de Wikipedia (también `/investigar`) |
| `/quiz <tema> [n]` | Preguntas de opción múltiple con respuestas, de 3 a 8 (Pro) |
| `/redacta <tipo> <tema>` | `ensayo`, `resumen`, `introduccion`, `conclusion` o `correo` (Pro) |

**Matemáticas** (`/calc`)

| Ejemplo | Resultado |
|---|---|
| `/calc 2+3*4` | Operaciones con precedencia, `÷`, `•`, `×`, `%`, `^`, `²`, `³`, `!` |
| `/calc √16 + π` | Raíces y constantes |
| `/calc sin(30°)` | Trigonometría (`°` convierte a grados) |
| `/calc log(8,2)`, `ln(e)` | Logaritmos |
| `/calc C(5,2)`, `P(5,2)` | Combinaciones y permutaciones |
| `/calc 2x+3=7` | Ecuaciones de una incógnita, incluidas cuadráticas y complejas |
| `/calc x+y=5; x-y=1` | Sistemas de hasta 3 incógnitas |
| `/calc 2x+y=5 en y=1` | Dar valores antes de resolver |
| `/calc 3 >= 2`, `2 ≠ 3` | Comparaciones |
| `/calc derivada(x^2, x, 3)` | Derivada en un punto |
| `/calc integral(x^2, x, 0, 1)` | Integral definida |
| `/calc suma(k, k, 1, 10)` | Sumatoria |

**Agenda**

| Comando | Descripción |
|---|---|
| `/agenda` | Tus pendientes, de la más cercana a la más lejana |
| `/agenda add 15/12 <texto>` | Agrega con fecha (`DD/MM` o `AAAA-MM-DD`). Sin fecha también sirve |
| `/agenda done <n>` / `/agenda del <n>` | Marca como hecha o borra, según el número de la lista |

**Stickers**

| Comando | Descripción |
|---|---|
| `/sticker` | Foto o video a sticker. Un video se vuelve sticker animado (máx. 8 s). Envíalo con el comando en el pie, o responde a uno |
| `/sticker nombre: Mi pack descripción: Mi nombre` | Igual, con nombre del pack y autor. También sirve `/sticker Mi pack \| Mi nombre` |
| `/sticker-with-audio` | Video con audio: sticker animado y, después, su audio como nota de voz |
| `/sticker-with-audio modo: video` | Clip MP4 de 8 s que se reproduce con sonido (un solo mensaje) |

WhatsApp no permite que un sticker tenga sonido. Por eso `/sticker-with-audio` envía dos mensajes: el sticker y el audio.

**Cuenta y utilidades**

| Comando | Descripción |
|---|---|
| `/nivel primaria\|secundaria\|bachillerato\|universidad` | Tu nivel educativo |
| `/perfil` | Tu plan, tu nivel y tus consultas de hoy |
| `/ia <pregunta>` | Pregunta libre a la IA |
| `/traducir <de> <a> <texto>` | Traducción (`/traducir es en Hola`) |
| `/hora [zona]` | Fecha y hora (`/hora America/Bogota`) |
| `/menu` | Lista de comandos, con banner |
| `/ping` | Comprueba que el bot responde |

**Admin**

| Comando | Descripción |
|---|---|
| `/status` | Estado del bot |
| `/rank add\|remove\|info admin\|pro\|ultra <persona>` | Roles. Solo el dueño da o quita `admin`; un admin puede dar Pro y Ultra |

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
| `/tarea` no responde con fotos | Revisa que tu plan sea Pro y que el modelo acepte imágenes. Las fotos deben pesar menos de 4 MB |
| `/tarea` dice que tu IA está en límite | Tu plan tiene un máximo diario. Revísalo con `/perfil` |
| El bot no arranca solo al reiniciar | Instala Termux:Boot desde la misma fuente que Termux y ábrelo una vez |
| La terminal no responde | Pulsa `Ctrl + C` y repite el comando |

## Documentación

- [Registro de cambios](CHANGELOG.md)
- [Seguridad](SECURITY.md)
- [Contribuir](CONTRIBUTING.md)

## Licencia

[MIT](LICENSE)
