#!/bin/sh
# Baja la foto de perfil de X de cada miembro de js/data.js a assets/img/miembros/<usuario>.jpg
# Uso: sh tools/fetch_avatars.sh   (desde la carpeta del proyecto)
cd "$(dirname "$0")/.." || exit 1
for h in $(node -e "global.window={};require('./js/data.js');console.log(window.LPT.members.map(m=>m.x).join(' '))"); do
  curl -sfL -m 30 "https://unavatar.io/x/$h?fallback=false" -o "assets/img/miembros/$h.jpg" && echo "ok $h" || echo "sin foto: $h"
done
