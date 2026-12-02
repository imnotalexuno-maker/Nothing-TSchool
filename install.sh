#!/data/data/com.termux/files/usr/bin/bash
# Nothing TSchool: instala dependencias del bot y configura el arranque automático.
set -e

for cmd in node npm git ffmpeg; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Falta $cmd. Instálalo con: pkg install -y git nodejs ffmpeg"
    exit 1
  fi
done

REPO="$(cd "$(dirname "$0")" && pwd)"
cd "$REPO"

echo "Instalando dependencias del bot..."
npm install --omit=dev

mkdir -p session data logs
chmod 700 session data logs

echo "Configurando arranque automático (requiere Termux:Boot)..."
BOOT_DIR="$HOME/.termux/boot"
mkdir -p "$BOOT_DIR"
cat > "$BOOT_DIR/nothing-tschool.sh" <<EOF
#!/data/data/com.termux/files/usr/bin/sh
termux-wake-lock
cd "$REPO" && nohup node watchdog.js start >/dev/null 2>&1 &
EOF
chmod +x "$BOOT_DIR/nothing-tschool.sh"

echo ""
echo "Instalación lista. Inicia el bot con: npm start"
