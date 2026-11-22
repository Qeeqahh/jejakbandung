#!/bin/sh
# Membuat peta API key dari PARTNER_API_KEYS (dipisah koma), lalu menjalankan nginx.
# Key hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda minus.
OUT=/etc/nginx/conf.d/00-apikeys.conf
mkdir -p /etc/nginx/conf.d
{
  echo 'map $http_x_api_key $api_key_ok {'
  echo '  default 0;'
  printf '%s\n' "$PARTNER_API_KEYS" | tr -d '\r' | tr ',' '\n' | while read -r k; do
    k=$(printf '%s' "$k" | tr -d ' ')
    case "$k" in
      ""|*[!A-Za-z0-9._-]*) ;;
      *) echo "  \"$k\" 1;" ;;
    esac
  done
  echo '}'
} > "$OUT"

nginx -t || exit 1
exec nginx -g 'daemon off;'
