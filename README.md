# Nothing TSchool

Bot académico de WhatsApp. Resuelve tareas con texto y fotos, explica temas, investiga con fuentes, arma quizzes y lleva tu agenda. Corre 24/7 en Termux (Android) con comandos que empiezan con `/`.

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
pkg install -y git nodejs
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
- `/menu` muestra todos los comandos.

Para usar la IA (necesaria para `/tarea`, `/explica`, `/investiga`, `/quiz`, `/redacta` e `/ia`):

```bash
npm run setup:ia
```

Pega tu API key de OpenAI o Groq y elige un modelo **que acepte imágenes** (por ejemplo `gpt-4o-mini`). Después aplica el cambio:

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

## Comandos

**Tareas**

| Comando | Descripción |
|---|---|
| `/tarea [indicaciones]` | Resuelve con texto, fotos o ambos. Las fotos recientes se usan solas |
| `/explica <tema>` | Idea principal, ejemplo y error común |
| `/investiga <tema>` | Resumen con fuente de Wikipedia (español) |
| `/quiz <tema> [n]` | Preguntas de opción múltiple con respuestas (3 a 8) |
| `/redacta <tipo> <tema>` | `ensayo`, `resumen`, `introduccion`, `conclusion` o `correo` |

**Agenda**

| Comando | Descripción |
|---|---|
| `/agenda` | Tus pendientes, de la más cercana a la más lejana |
| `/agenda add 15/12 <texto>` | Agrega con fecha (`DD/MM` o `AAAA-MM-DD`). Sin fecha también sirve |
| `/agenda done <n>` / `/agenda del <n>` | Marca como hecha o borra, según el número de la lista |

**Utilidades**

| Comando | Descripción |
|---|---|
| `/calc <expresión>` | Calculadora (`/calc 2+3*4`) |
| `/traducir <de> <a> <texto>` | Traducción (`/traducir es en Hola`) |
| `/hora [zona]` | Fecha y hora (`/hora America/Bogota`) |
| `/ia <pregunta>` | Pregunta libre a la IA |
| `/menu` | Lista de comandos |

**Admin**

| Comando | Descripción |
|---|---|
| `/status` | Estado del bot |
| `/rank add\|remove\|info <número o @tag>` | Admins extra (solo el dueño) |

El dueño es la cuenta vinculada al bot. Las consultas a la IA tienen un límite de 6 por minuto por usuario.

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
| `bash install.sh` dice que falta algo | Instala lo indicado con `pkg install -y git nodejs` |
| `npm install` falla | Ejecuta `pkg install -y python make clang` y repite `bash install.sh` |
| `npm run update` dice que hay cambios locales | Revisa con `git status`. No edites archivos del proyecto |
| `npm start` pide vincular otra vez | Se cerró la sesión en WhatsApp. Ejecuta `rm -rf session` y luego `npm start` |
| `/tarea` dice que la IA no está configurada | Ejecuta `npm run setup:ia` |
| `/tarea` no responde con fotos | Revisa que el modelo acepte imágenes. Las fotos deben pesar menos de 4 MB |
| El bot no arranca solo al reiniciar | Instala Termux:Boot desde la misma fuente que Termux y ábrelo una vez |
| La terminal no responde | Pulsa `Ctrl + C` y repite el comando |

## Documentación

- [Registro de cambios](CHANGELOG.md)
- [Seguridad](SECURITY.md)
- [Contribuir](CONTRIBUTING.md)

## Licencia

[MIT](LICENSE)
