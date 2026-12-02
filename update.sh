#!/data/data/com.termux/files/usr/bin/bash
# Actualiza Nothing TSchool sin cerrar sesión: respalda, detiene, actualiza, verifica y reinicia.
# Si algo falla, vuelve a la versión anterior. Nunca borra session/, .env ni data/.
set -u

REPO="$(cd "$(dirname "$0")" && pwd)"
cd "$REPO" || exit 1
export GIT_TERMINAL_PROMPT=0 # nunca pedir usuario o contraseña: evita quedarse trabado
KEEP_BACKUPS=5
PREV=""

say() { echo "[update] $*"; }

is_linked() {
  node --input-type=commonjs -e "try { process.exit(JSON.parse(require('fs').readFileSync('session/creds.json','utf8')).registered ? 0 : 1) } catch { process.exit(1) }"
}

start_bot() {
  if is_linked; then
    nohup node watchdog.js start >/dev/null 2>&1 &
    return 0
  fi
  say "No hay sesión vinculada. Ejecuta: npm start"
  return 1
}

# Si algo falla después de detener el bot: vuelve a la versión anterior y reinicia.
fail() {
  say "ERROR: $1"
  if [ -n "$PREV" ]; then
    say "Volviendo a la versión anterior..."
    git reset -q --hard "$PREV" || true
    timeout 600 npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 || true
  fi
  if start_bot; then say "Bot reiniciado con la versión anterior."; fi
  say "Tu sesión, .env y datos no se tocaron."
  exit 1
}

say "Versión actual: $(node -p "require('./package.json').version")"

# 1. No actualizar si hay cambios en archivos del proyecto
if ! git diff --quiet || ! git diff --cached --quiet; then
  say "ERROR: hay cambios locales en archivos del proyecto. Revisa con: git status"
  exit 1
fi

# 2. Detener el bot y esperar a que termine
say "Deteniendo el bot..."
node watchdog.js stop >/dev/null 2>&1 || true
STOPPED=0
for _ in $(seq 1 30); do
  pid="$(cat data/watchdog.pid 2>/dev/null || true)"
  if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then
    STOPPED=1
    break
  fi
  sleep 1
done
[ "$STOPPED" = 1 ] || { say "No pude detener el bot. Ejecuta: npm stop"; exit 1; }

PREV="$(git rev-parse HEAD)"

# 3. Respaldo de sesión, configuración y datos
BACKUP="backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP" || fail "No pude crear el respaldo."
for item in session .env data; do
  [ -e "$item" ] && { cp -r "$item" "$BACKUP/" || fail "No pude respaldar $item."; }
done
say "Respaldo guardado en $BACKUP"
ls -1dt backups/*/ 2>/dev/null | tail -n +$((KEEP_BACKUPS + 1)) | while read -r old; do rm -rf "$old"; done

# 4. Descargar la nueva versión (solo avance limpio; sin pedir contraseña)
say "Descargando cambios..."
timeout 120 git pull --ff-only --quiet || fail "No pude descargar los cambios. Revisa tu conexión."

# 5. Dependencias y revisión de sintaxis
say "Instalando dependencias..."
timeout 600 npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 || fail "No pude instalar dependencias."
node scripts/check.js >/dev/null 2>&1 || fail "La nueva versión tiene errores de sintaxis."

# 6. Reiniciar y confirmar la conexión
say "Reiniciando el bot..."
start_bot || exit 1
BEFORE="$(cat logs/bot.log 2>/dev/null | wc -l)"
for _ in $(seq 1 60); do
  if tail -n +$((BEFORE + 1)) logs/bot.log 2>/dev/null | grep -q "conectado"; then
    say "Listo: Nothing TSchool $(node -p "require('./package.json').version") conectado. Sesión conservada."
    exit 0
  fi
  sleep 1
done
say "Actualizado, pero aún no confirma la conexión. Revisa con: npm run status"
