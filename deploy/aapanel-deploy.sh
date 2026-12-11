#!/usr/bin/env bash
# Dijalankan di server (oleh GitHub Actions, via sudo):
#   sudo bash aapanel-deploy.sh <release.tgz> <commit-sha>
# Struktur di server:
#   $APP_DIR/releases/<waktu>-<sha>/   ← kode tiap rilis
#   $APP_DIR/shared/.env               ← rahasia (dibuat manual sekali)
#   $APP_DIR/shared/storage/           ← session, cache, log (tetap antar rilis)
#   $APP_DIR/current → releases/...    ← root situs aaPanel: $APP_DIR/current/public
set -euo pipefail

TARBALL="${1:?path release.tgz}"
SHA="${2:?commit sha}"
APP_DIR="${APP_DIR:-/www/wwwroot/ayamkremespanjer.com}"
PHP_BIN="${PHP_BIN:-/www/server/php/84/bin/php}"
PHP_FPM_RELOAD="${PHP_FPM_RELOAD:-/etc/init.d/php-fpm-84 reload}"
WEB_USER="${WEB_USER:-www}"
DOMAIN="${DOMAIN:-}"
KEEP="${KEEP_RELEASES:-5}"

log() { echo "▶ $*"; }
die() { echo "✖ $*" >&2; exit 1; }

[ -x "$PHP_BIN" ] || die "PHP tidak ditemukan di $PHP_BIN (pasang PHP 8.4 di aaPanel atau ubah PHP_BIN)."
[ -f "$APP_DIR/shared/.env" ] || die "Belum ada $APP_DIR/shared/.env — buat dulu (lihat DEPLOY.md langkah 6)."
id "$WEB_USER" >/dev/null 2>&1 || die "User web '$WEB_USER' tidak ada."

REL="$APP_DIR/releases/$(date +%Y%m%d%H%M%S)-${SHA:0:7}"
PREV="$(readlink -f "$APP_DIR/current" 2>/dev/null || true)"

log "Ekstrak rilis ke $REL"
mkdir -p "$REL" "$APP_DIR/shared/storage"
tar -xzf "$TARBALL" -C "$REL"

log "Hubungkan .env & storage bersama"
mkdir -p "$APP_DIR"/shared/storage/{app/public,framework/{cache/data,sessions,views},logs}
rm -rf "$REL/storage"
ln -s "$APP_DIR/shared/storage" "$REL/storage"
ln -sf "$APP_DIR/shared/.env" "$REL/.env"
mkdir -p "$REL/bootstrap/cache"
chown -R "$WEB_USER:$WEB_USER" "$REL" "$APP_DIR/shared/storage"
chmod 640 "$APP_DIR/shared/.env"; chown root:"$WEB_USER" "$APP_DIR/shared/.env"

log "Optimasi Laravel"
art() { (cd "$REL" && sudo -u "$WEB_USER" "$PHP_BIN" artisan "$@" --no-interaction); }
art cache:clear || true          # data menu (kremes.json) di-cache "selamanya"
art config:cache
art route:cache
art view:cache
art event:cache

log "Aktifkan rilis (atomic)"
ln -sfn "$REL" "$APP_DIR/current.new"
mv -Tf "$APP_DIR/current.new" "$APP_DIR/current"
$PHP_FPM_RELOAD >/dev/null   # kosongkan OPcache

log "Cek kesehatan"
sleep 2
ok=0
if [ -n "$DOMAIN" ]; then
  curl -fsS -k --max-time 15 --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/up" >/dev/null && ok=1
  [ "$ok" = 1 ] || curl -fsS --max-time 15 -H "Host: $DOMAIN" "http://127.0.0.1/up" -o /dev/null && ok=1
else
  curl -fsS --max-time 15 "http://127.0.0.1/up" -o /dev/null && ok=1
fi

if [ "$ok" != 1 ]; then
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    echo "✖ Cek kesehatan gagal → kembali ke rilis sebelumnya: $PREV" >&2
    ln -sfn "$PREV" "$APP_DIR/current.new" && mv -Tf "$APP_DIR/current.new" "$APP_DIR/current"
    $PHP_FPM_RELOAD >/dev/null
  fi
  die "Deploy gagal. Cek log: $APP_DIR/shared/storage/logs dan /www/wwwlogs/"
fi

log "Bersihkan rilis lama (simpan $KEEP terakhir)"
ls -1dt "$APP_DIR"/releases/*/ 2>/dev/null | tail -n +"$((KEEP + 1))" | xargs -r rm -rf
rm -f "$TARBALL"

echo "✅ Deploy sukses: $(basename "$REL")"
