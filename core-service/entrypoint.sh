#!/bin/sh
set -e
# Superuser dibuat/diperbarui dari env (PB_ADMIN_EMAIL, PB_ADMIN_PASSWORD) agar tidak perlu setup manual.
if [ -n "$PB_ADMIN_EMAIL" ] && [ -n "$PB_ADMIN_PASSWORD" ]; then
  /pb/pocketbase superuser upsert "$PB_ADMIN_EMAIL" "$PB_ADMIN_PASSWORD" --dir=/pb_data
fi
# Migrasi skema + data contoh dijalankan otomatis saat start (pb_migrations).
exec /pb/pocketbase serve --http=0.0.0.0:8090 --dir=/pb_data \
  --hooksDir=/pb/pb_hooks --migrationsDir=/pb/pb_migrations
