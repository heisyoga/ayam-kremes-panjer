#!/bin/sh
set -e
cd /var/www/html

if [ -z "$APP_KEY" ]; then
  echo "[entrypoint] APP_KEY belum diisi di .env (buat dengan: php artisan key:generate --show)" >&2
  exit 1
fi

mkdir -p storage/app/public storage/framework/cache/data storage/framework/sessions \
         storage/framework/views storage/logs bootstrap/cache

# Data menu (kremes.json) di-cache "selamanya" → wajib dibersihkan di setiap deploy.
php artisan cache:clear --no-interaction || true
php artisan config:cache --no-interaction
php artisan route:cache --no-interaction
php artisan view:cache --no-interaction
php artisan event:cache --no-interaction

chown -R www-data:www-data storage bootstrap/cache
exec "$@"
