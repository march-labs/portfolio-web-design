#!/bin/sh
# Compila la imagen y comprueba el contenedor como lo serviría Dokploy. Uso: npm run test:image
set -eu
IMG="portfolio-web-test:$$"
fail() { echo "FALLO: $*" >&2; exit 1; }
cleanup() { docker rm -f "$C1" "$C2" >/dev/null 2>&1 || true; docker image rm "$IMG" >/dev/null 2>&1 || true; }
C1=""; C2=""
trap cleanup EXIT INT TERM

docker build -q -t "$IMG" . >/dev/null
C1=$(docker run -d -p 127.0.0.1::80 "$IMG")
C2=$(docker run -d -p 127.0.0.1::80 -e X_ROBOTS_TAG="noindex, nofollow" "$IMG")
P1=$(docker port "$C1" 80 | head -n1 | sed 's/.*://')
P2=$(docker port "$C2" 80 | head -n1 | sed 's/.*://')
B1="http://127.0.0.1:$P1"; B2="http://127.0.0.1:$P2"
i=0; until curl -fs -o /dev/null "$B1/" && curl -fs -o /dev/null "$B2/"; do i=$((i+1)); [ $i -lt 30 ] || fail "el contenedor no arranca"; sleep 1; done

code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
hdr() { curl -s -D - -o /dev/null "$1" | tr -d '\r' | grep -i "^$2:" || true; }

[ "$(code "$B1/")" = 200 ] || fail "/ no da 200"
[ "$(code "$B1/no-existe")" = 404 ] || fail "ruta inexistente no da 404"
if docker run --rm --entrypoint test "$IMG" -f /usr/share/nginx/html/404.html; then curl -s "$B1/no-existe" | grep -q "no encontrada" || fail "404 sin la página 404.html"; fi
[ "$(code "$B1/.env")" = 404 ] || fail "/.env no da 404"
[ "$(code "$B1/.git/config")" = 404 ] || fail "/.git/config no da 404"
hdr "$B1/" strict-transport-security | grep -q max-age || fail "falta HSTS"
hdr "$B1/" x-content-type-options | grep -q nosniff || fail "falta nosniff"
hdr "$B1/" x-frame-options | grep -q SAMEORIGIN || fail "falta X-Frame-Options"
hdr "$B1/" server | grep -qv '[0-9]' || fail "nginx muestra su versión"
[ -z "$(hdr "$B1/" x-robots-tag)" ] || fail "X-Robots-Tag presente en producción"
hdr "$B2/" x-robots-tag | grep -q noindex || fail "X-Robots-Tag no se aplica en staging"
hdr "$B2/no-existe" x-robots-tag | grep -q noindex || fail "X-Robots-Tag no se aplica en la 404"
ASSET=$(curl -s "$B1/" | grep -oE '/_astro/[^"'"'"'() ]+' | head -n1 || true)
if [ -n "$ASSET" ]; then
  hdr "$B1$ASSET" cache-control | grep -q immutable || fail "/_astro sin caché larga"
fi
echo "OK: imagen verificada (200, 404 propia, ocultos 404, cabeceras, X-Robots-Tag)"
