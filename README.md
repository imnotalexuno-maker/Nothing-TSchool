# Nothing TSchool

<p align="center">
  <img src="https://img.shields.io/badge/NOTHING-TSCHOOL-111827?style=for-the-badge&labelColor=05070B" alt="Nothing TSchool" />
  <img src="https://img.shields.io/badge/WhatsApp-Bot-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp bot" />
</p>

<p align="center">
  <strong>Tu asistente académico en WhatsApp.</strong><br>
  Aprende, resuelve tareas, investiga y organiza tus actividades desde un solo chat.
</p>

<p align="center">
  <img src="https://img.shields.io/github/v/tag/imnotalexuno-maker/Nothing-TSchool?label=VERSI%C3%93N&style=flat-square&color=2563EB" alt="Versión" />
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A518-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/PLATAFORMA-Termux%20%2F%20Android-64748B?style=flat-square" alt="Termux Android" />
  <img src="https://img.shields.io/badge/LICENCIA-MIT-0F766E?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/github/languages/top/imnotalexuno-maker/Nothing-TSchool?style=flat-square&color=7C3AED" alt="Lenguaje principal" />
  <img src="https://img.shields.io/github/languages/count/imnotalexuno-maker/Nothing-TSchool?style=flat-square&color=0EA5E9" alt="Lenguajes" />
  <img src="https://img.shields.io/github/contributors/imnotalexuno-maker/Nothing-TSchool?style=flat-square&color=16A34A" alt="Colaboradores" />
</p>

---

## ¿Qué es Nothing TSchool?

**Nothing TSchool** es un asistente académico para WhatsApp desarrollado en Node.js y optimizado para ejecutarse en Termux sobre Android. Está pensado para estudiantes de México: usa el sistema educativo de la SEP como referencia y enlaza los libros oficiales de CONALITEG. Integra Google Gemini para ofrecer apoyo educativo mediante texto e imágenes, con herramientas de cálculo, investigación, organización y seguimiento de tareas. Su arquitectura modular permite gestionar funciones, niveles de acceso y servicios desde una sola plataforma.

- **Asistencia académica:** tareas, explicaciones, resúmenes y cuestionarios.
- **Multimodalidad:** envía fotografías de ejercicios con los planes compatibles.
- **Herramientas:** calculadora, conversiones, agenda y recordatorios.
- **Personalización:** adapta las explicaciones a tu nivel educativo.
- **Ejecución móvil:** funciona desde Termux en Android.

> Nothing TSchool es una herramienta de apoyo. Revisa y comprende las respuestas antes de entregarlas.

## Contenido

- [Instalación](#instalación)
- [Configuración de IA](#configuración-de-ia)
- [Planes](#planes)
- [Comandos](#comandos)
- [Actualización](#actualización)
- [Control y mantenimiento](#control-y-mantenimiento)
- [Solución de problemas](#solución-de-problemas)
- [Arquitectura](#arquitectura-del-proyecto)
- [Documentación y contribuciones](#documentación-y-contribuciones)

## Instalación

Necesitas Android, Termux y Node.js 18 o superior. Instala Termux desde una fuente confiable y, si quieres iniciar el bot al encender el teléfono, instala también Termux:Boot desde la misma fuente.

Ejecuta los comandos en orden:

**1. Permitir el acceso al almacenamiento**
```bash
termux-setup-storage
```
Si aparece `(y/n)`, escribe `y` y pulsa Enter.

**2. Actualizar los paquetes**
```bash
pkg update -y && pkg upgrade -y
```

**3. Instalar dependencias**
```bash
pkg install -y git nodejs ffmpeg
```

**4. Descargar el repositorio**
```bash
git clone https://github.com/imnotalexuno-maker/Nothing-TSchool.git
cd Nothing-TSchool
```

**5. Instalar y ejecutar**
```bash
bash install.sh
npm start
```

El asistente de inicio permite vincular WhatsApp mediante código QR (opción **1**) o código de 8 dígitos (opción **2**). Después, completa la vinculación desde **WhatsApp → Dispositivos vinculados**.

Los avisos `npm warn allow-scripts` pueden aparecer durante la instalación y no necesariamente indican un error.

## Configuración de IA

La IA es necesaria para comandos como `/tarea`, `/explica`, `/investiga`, `/quiz`, `/redacta`, `/resumen`, `/corregir`, `/estudio`, `/ia` y `/calc`.

Inicia el asistente de configuración:

```bash
npm run setup:ia
```

Nothing TSchool utiliza **Google Gemini** mediante el endpoint compatible con OpenAI de Google. Ejecuta el asistente, introduce tu API key de Google AI Studio y confirma el modelo configurado (por defecto, `gemini-3.5-flash-lite`, según la configuración actual del proyecto). La integración admite texto e imágenes para los comandos compatibles. Protege tu API key: no la publiques ni la compartas.

Reinicia el bot para aplicar los cambios:

```bash
npm stop
npm start
```

## Planes

Nothing TSchool ofrece tres niveles. Los límites que se muestran aquí corresponden a la configuración documentada del proyecto y pueden cambiar entre versiones.

| Característica | Basic | Pro | Ultra |
|:--|:--:|:--:|:--:|
| Consultas de IA por día | 10 | 60 | Sin límite |
| Tareas con texto | Sí | Sí | Sí |
| Fotos por tarea | — | 4 | 8 |
| Memoria conversacional persistente | Disponible al activarla | Disponible al activarla | Disponible al activarla |
| Quiz, redacción y resumen | — | Sí | Sí |
| Corrección y plan de estudio | — | — | Sí |
| Recordatorios activos | 3 | 20 | 100 |

Las consultas de IA que fallan no cuentan contra el límite diario. La memoria persistente de `/ia` está disponible en todos los planes cuando se activa manualmente. En chats privados y grupos se administra por separado; en grupos, solo los administradores pueden activarla o borrarla. Se guardan mensajes de texto y captions localmente en `data/memory/`. El dueño asigna Pro y Ultra mediante `/rank`; las suscripciones pueden tener vencimiento. El dueño y los administradores tienen Ultra.

## Comandos

**Prefijos:** en chats privados, todos los comandos usan `#` (por ejemplo, `#menu` y `#tarea`). En grupos, usan `/` (por ejemplo, `/menu` y `/tarea`). El bot no mezcla prefijos entre ambos tipos de chat.

En un chat privado puedes activar respuestas automáticas con `#ia always true but private`, desactivarlas con `#ia always false` y consultar el estado con `#ia always status`. Este modo responde a mensajes normales solo en ese chat privado; los grupos conservan su configuración independiente.

Usa `#menu` en privado o `/menu` en grupos para ver los comandos organizados por categorías. Las tablas siguientes muestran `/` por brevedad; en privado, sustituye ese prefijo por `#`: Tareas y estudio, Matemáticas, Agenda, Stickers y Utilidades. Los comandos Pro y Ultra indican el plan requerido entre paréntesis. La sección Admin solo es visible para el dueño y los administradores.

![Basic](https://img.shields.io/badge/PLAN-BASIC-64748B?style=for-the-badge)

### Basic

| Comando | Función |
|:--|:--|
| `/tarea [indicaciones]` | Resuelve tareas con texto. |
| `/explica <tema>` | Explica un tema con idea principal, ejemplo y error común. |
| `/investiga <tema>` | Resume información con fuente de Wikipedia. También `/investigar`. |
| `/libros [nivel] [grado]` | Libros oficiales de CONALITEG de tu nivel y grado, con enlace (`/libros primaria 3`). Solo da el enlace: el bot no lee el contenido de los libros. |
| `/ia <pregunta>` | Consulta libre a la IA. Usa `/ia borrar` para borrar la charla. |
| `/ia always true\|null\|false` | En grupos, responde al mencionar "ia" o desactiva el modo. En privado, usa `#ia always true but private` para responder a todos los mensajes privados. |
| `/ia behavior <texto>` | Personaliza el estilo de la IA automática sin un límite artificial de caracteres. Usa `reset` para restaurar el estilo normal. |
| `/ia memoria on\|off\|status\|clear` | Activa, pausa, consulta o borra la memoria persistente del chat. En grupos, solo admins pueden administrarla. |
| `/calc <problema>` | Resuelve problemas con procedimiento. |
| `/calc rapido <expresión>` | Calculadora sin IA. |
| `/promedio 8 9 7.5` | Calcula promedios; admite pesos, por ejemplo `8:30 9:20`. |
| `/convertir 5 km mi` | Convierte unidades de longitud, masa, volumen, tiempo, datos y temperatura. |
| `/faltan 15/12 Examen` | Cuenta regresiva para una fecha. |
| `/recordar 30 min estudiar` | Programa un recordatorio de hasta 24 horas. También: `lista` y `borrar <id>`. Los recordatorios se conservan tras reiniciar. |
| `/agenda` | Consulta tu agenda. Admite `add`, `done` y `del`. |
| `/sticker` | Convierte una foto o video en sticker. |
| `/nivel <nivel>` | Configura primaria, secundaria, bachillerato o universidad. |
| `/traducir <de> <a> <texto>` | Traduce texto, por ejemplo `/traducir es en Hola`. |
| `/hora [zona]` | Muestra fecha y hora; admite zonas como `America/Bogota`. |
| `/perfil` (`/profile`) | Muestra plan, suscripción, uso y estadísticas. |
| `/info` | Información del bot, planes, novedades y privacidad. |
| `/menu` (`/ayuda`) | Muestra los comandos disponibles por categoría. |
| `/ping` | Comprueba si el bot responde. |

![Pro](https://img.shields.io/badge/PLAN-PRO-2563EB?style=for-the-badge)

### Pro

Incluye las funciones de Basic.

| Comando | Función |
|:--|:--|
| `/tarea` con fotos | Resuelve tareas con hasta 4 fotografías. |
| `/quiz <tema> [n]` | Crea preguntas de opción múltiple (3 a 8). |
| `/redacta <tipo> <tema>` | Redacta ensayos, resúmenes, introducciones, conclusiones o correos. |
| `/resumen <texto>` | Resume un texto o el mensaje al que respondes. |
| `/ia` | Mantiene memoria de la conversación durante 15 minutos. |

![Ultra](https://img.shields.io/badge/PLAN-ULTRA-7C3AED?style=for-the-badge)

### Ultra

Incluye las funciones de Pro.

| Comando | Función |
|:--|:--|
| `/corregir [tema]` | Corrige tus respuestas, asigna una nota y señala qué mejorar. |
| `/estudio 15/12 <tema>` | Organiza un plan de estudio hasta la fecha indicada y agrega sesiones a tu agenda. |

![Admin](https://img.shields.io/badge/ACCESO-ADMIN-DC2626?style=for-the-badge)

### Administración

Disponible para el dueño y administradores.

| Comando | Función |
|:--|:--|
| `/perfil <número>` | Consulta el perfil y suscripción de otra persona. Se registra en `logs/admin.log`. |
| `/rank add\|remove\|info admin\|pro\|ultra <persona> [días]` | Administra roles y suscripciones. Solo el dueño puede asignar o quitar administradores. |
| `/status` | Consulta el estado del bot. |

Cada cambio de rol queda registrado en `logs/roles.log`. El dueño es la cuenta que vinculó el bot.

### Ejemplos de calculadora

| Entrada | Uso |
|:--|:--|
| `/calc 2x+3=7` | Ecuación con procedimiento. |
| `/calc rapido sin(30°)` | Operaciones, raíces, trigonometría y más. |
| `/calc rapido x+y=5; x-y=1` | Sistema de hasta 3 incógnitas. |

La calculadora rápida admite expresiones como `√`, `π`, `÷`, `%`, potencias, factoriales, logaritmos, combinaciones, sistemas, derivadas e integrales.

## Actualización

Desde la carpeta del proyecto:

```bash
cd ~/Nothing-TSchool
npm run update
```

El actualizador respalda la sesión, `.env` y los datos; detiene el bot, descarga la versión nueva y lo inicia de nuevo. Está diseñado para conservar la sesión y volver a la versión anterior si ocurre un fallo.

Si detecta cambios locales, puede detener la actualización. Comprueba el estado con:

```bash
git status
```

## Control y mantenimiento

```bash
npm run status
npm stop
npm start
```

Los registros se guardan en `logs/bot.log`. Para mantener el servicio activo, revisa la optimización de batería de Android para Termux y Termux:Boot.

### Comandos útiles para desarrollo

Ejecuta estos comandos desde la carpeta del proyecto:

| Comando | Uso |
|:--|:--|
| `npm run check` | Comprueba la estructura y consistencia del proyecto. |
| `npm test` | Ejecuta las pruebas automatizadas de Node.js. |
| `npm run audit` | Revisa vulnerabilidades de dependencias de producción. |
| `npm run status` | Consulta el estado del bot. |
| `npm stop` | Detiene el proceso administrado por el watchdog. |
| `npm start` | Inicia el bot y ejecuta el asistente de configuración si hace falta. |
| `npm run setup:ia` | Configura o cambia la API key y el modelo de Gemini. |

`npm run dev` inicia directamente `index.js` y está pensado para desarrollo; para el uso normal, utiliza `npm start`.

## Solución de problemas

| Problema | Qué revisar |
|:--|:--|
| La carpeta del repositorio ya existe | Ejecuta `cd ~/Nothing-TSchool` y luego `npm run update`. |
| Faltan dependencias | Ejecuta `pkg install -y git nodejs ffmpeg`. |
| Sticker sin FFmpeg | Ejecuta `pkg install -y ffmpeg`. |
| Falla la instalación de paquetes | Prueba `pkg install -y python make clang` y vuelve a ejecutar `bash install.sh`. |
| Hay cambios locales y no actualiza | Revisa `git status` antes de modificar o descartar archivos. |
| La IA no está configurada | Ejecuta `npm run setup:ia`. |
| La IA indica modelo no disponible o 404 | Revisa el modelo configurado con `npm run setup:ia`. |
| Las tareas con fotos no responden | Comprueba que tu plan admita imágenes y que cada foto pese menos de 4 MB. |
| Alcanzaste el límite diario | Consulta tu consumo con `/perfil`. |
| Un recordatorio no llegó | El bot debe estar conectado a la hora programada; revisa `/recordar lista`. |
| No inicia tras reiniciar Android | Instala Termux:Boot desde la misma fuente que Termux y ábrelo una vez. |
| La terminal parece bloqueada | Pulsa `Ctrl + C` y vuelve a ejecutar el comando necesario. |

## Arquitectura del proyecto

La estructura modular está organizada por responsabilidades:

- `src/commands/`: comandos de WhatsApp.
- `src/core/`: enrutamiento, permisos, límites y texto.
- `src/domain/`: reglas de negocio y cálculos.
- `src/diagnostics/`: diagnóstico del proceso y recursos locales.
- `src/services/`: IA, HTTP, medios, stickers, agenda y auditoría.
- `src/store/`: perfiles, roles y persistencia.
- `src/utils/`: utilidades reutilizables, incluida escritura JSON atómica.
- `test/`: pruebas automatizadas.
- `docs/`: arquitectura y mantenimiento.

Consulta [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) y [docs/MAINTENANCE.md](docs/MAINTENANCE.md) para conocer el flujo interno y cómo preparar parches.

`npm run verify` ejecuta las comprobaciones de sintaxis y todas las pruebas en un solo comando.

## Documentación y contribuciones

La documentación adicional está disponible en:

- [CHANGELOG.md](CHANGELOG.md) — historial de cambios (última versión documentada: **0.5.0**, 3 de diciembre de 2026).
- [SECURITY.md](SECURITY.md) — reporte de vulnerabilidades y seguridad.
- [CONTRIBUTING.md](CONTRIBUTING.md) — guía para contribuir.

Las contribuciones mediante issues y pull requests son bienvenidas. Describe el problema, los pasos para reproducirlo y los cambios propuestos.

## Estado del repositorio

Las siguientes insignias se actualizan automáticamente desde GitHub: lenguajes detectados y colaboradores con contribuciones registradas.

## Tecnologías

- **Node.js** — entorno de ejecución.
- **Termux** — ejecución en Android.
- **WhatsApp** — interfaz de conversación.
- **Google AI Studio** — proveedor de IA configurable.
- **FFmpeg** — procesamiento multimedia.

## IA actualizada, calendario y noticias

La versión 0.5.0 usa la API nativa Interactions de Gemini, añade fecha y hora actuales a cada consulta y permite elegir modelos recientes desde `npm run setup:ia`. Incluye `/calendario [MM/AAAA]` para visualizar entregas de la agenda y `/noticias <tema> [24h|7d|30d]` para consultar titulares recientes con enlaces.

Consulta [docs/GEMINI-CALENDAR-NEWS.md](docs/GEMINI-CALENDAR-NEWS.md) para conocer los modelos, el contexto temporal y las fuentes de noticias.

## Licencia

Este proyecto se distribuye bajo la licencia [MIT](LICENSE).
