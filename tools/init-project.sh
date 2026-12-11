#!/usr/bin/env bash
# Membuat project Laravel 13 lengkap dari folder overlay ini — hanya butuh Docker DI LAPTOP
# (Docker hanya untuk menyiapkan project; server aaPanel tidak memakai Docker).
# Pemakaian:  bash tools/init-project.sh ../ayam-kremes-panjer
set -euo pipefail

OVERLAY="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-../ayam-kremes-panjer}"
mkdir -p "$(dirname "$TARGET")"
TARGET="$(cd "$(dirname "$TARGET")" && pwd)/$(basename "$TARGET")"
UIDGID="$(id -u):$(id -g)"

if [ -e "$TARGET" ] && [ -n "$(ls -A "$TARGET" 2>/dev/null)" ]; then
  echo "Folder $TARGET sudah ada dan tidak kosong. Pilih nama lain." >&2; exit 1
fi
command -v docker >/dev/null || { echo "Docker belum terpasang." >&2; exit 1; }

echo "1/5  Membuat Laravel 13 baru → $TARGET"
docker run --rm -u "$UIDGID" -e COMPOSER_HOME=/tmp/composer \
  -v "$(dirname "$TARGET")":/work -w /work composer:2 \
  create-project laravel/laravel:^13.0 "$(basename "$TARGET")" --prefer-dist --no-interaction

echo "2/5  Menimpa dengan file Ayam Kremes Panjer"
( cd "$OVERLAY" && tar --exclude='./.gitignore' --exclude='./.env.ai' -cf - . ) | ( cd "$TARGET" && tar -xf - )
# Gabungkan .gitignore (jangan timpa milik Laravel yang mengabaikan vendor/ & node_modules/)
{ echo ""; echo "# Ayam Kremes Panjer"; echo ".env.ai"; } >> "$TARGET/.gitignore"
# Simpan .env.ai (berisi API key) di luar repo-commit; sudah di-.gitignore
[ -f "$OVERLAY/.env.ai" ] && cp "$OVERLAY/.env.ai" "$TARGET/.env.ai"

echo "3/5  Mengatur .env (session/cache: file, bahasa: id)"
docker run --rm -u "$UIDGID" -v "$TARGET":/app -w /app php:8.4-cli-alpine php -r '
$e = ".env"; $v = file_get_contents($e);
foreach (["SESSION_DRIVER" => "file", "CACHE_STORE" => "file", "QUEUE_CONNECTION" => "sync", "APP_LOCALE" => "id"] as $k => $val) {
  $v = preg_match("/^$k=.*/m", $v) ? preg_replace("/^$k=.*/m", "$k=$val", $v) : $v . "\n$k=$val";
}
file_put_contents($e, $v);'
cat "$OVERLAY/.env.ai.example" >> "$TARGET/.env"

echo "4/5  Memasang paket front-end & build uji (Vite + Tailwind + Motion)"
docker run --rm -u "$UIDGID" -e HOME=/tmp -v "$TARGET":/app -w /app node:22-alpine \
  sh -c "npm install --no-audit --no-fund && npm install motion --no-audit --no-fund && npm run build"

echo "5/5  Inisialisasi git"
( cd "$TARGET" && git init -q -b main && git add -A && git commit -qm "Ayam Kremes Panjer: landing page + deploy aaPanel" ) \
  || echo "   (lewati: git belum dikonfigurasi; jalankan git init/commit manual)"

cat <<MSG

Selesai ✅  Project lengkap ada di: $TARGET
Langkah berikutnya (lihat DEPLOY.md):
  cd "$TARGET"
  git remote add origin https://github.com/USERNAME/ayam-kremes-panjer.git
  git push -u origin main
MSG
