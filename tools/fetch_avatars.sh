#!/bin/sh
# Baja la foto de perfil de X de cada miembro de js/data.js y la guarda como
# assets/img/miembros/<usuario>.webp a 240 × 240 (el doble del tamaño máximo en pantalla).
# Uso: sh tools/fetch_avatars.sh   (desde la carpeta del proyecto). Necesita cwebp.
cd "$(dirname "$0")/.." || exit 1
tmp=$(mktemp -d)
for h in $(node -e "global.window={};require('./js/data.js');console.log(window.LPT.members.map(m=>m.x).join(' '))"); do
  if curl -sfL -m 30 "https://unavatar.io/x/$h?fallback=false" -o "$tmp/$h" &&
     cwebp -quiet -q 80 -resize 240 240 "$tmp/$h" -o "assets/img/miembros/$h.webp"; then
    echo "ok $h"
  else
    echo "sin foto: $h"
  fi
done
rm -rf "$tmp"
