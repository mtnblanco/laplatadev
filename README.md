# La Plata Dev

Comunidad tech para devs, diseñadores y curiosos de La Plata y alrededores. Meetups, talleres, hackatones y cowork days gratis, para conocernos, mostrar lo que hacemos y conseguir laburo.

**Sitio:** [laplata.dev](https://www.laplata.dev)

## Sumate
- [Discord](https://discord.gg/JUj3E2jKgs): el canal principal.
- [WhatsApp](https://chat.whatsapp.com/KBEIWzZVi9AJFmRHB5AY4F)
- [Instagram](https://www.instagram.com/laplatadev/) · [X](https://x.com/laplatadev)

¿Querés proponer un cambio al sitio o sumarte a la lista de miembros? Mirá [cómo contribuir](CONTRIBUTING.md).

## Correrlo local
Sitio estático (HTML, CSS y JS, sin build):

```bash
python3 -m http.server 4377   # y abrir http://localhost:4377
```

## Estructura
```
index.html            la página: textos, encuentros y preguntas
css/styles.css        estilos (los colores van en :root)
css/fonts.css         la tipografía Recursive
js/data.js            links y miembros
js/main.js            interacción: plano, cinta de miembros, menú y animaciones
js/plano-data.js      el plano de La Plata, generado desde OpenStreetMap
assets/               fuentes, librerías, fotos de miembros e imagen para compartir
docs/                 guía de diseño (HTML y PDF)
discord/              estructura y normas del servidor de Discord
tools/                scripts para regenerar el plano, las fotos y la imagen para compartir
```

## Dónde se edita
- **Links y miembros:** `js/data.js`. Un link en `"#"` oculta su botón.
- **Textos, encuentros y preguntas:** `index.html`.
- **Fotos de miembros:** `sh tools/fetch_avatars.sh` baja la foto de X de cada miembro y la pasa a WebP de 240 px (necesita `cwebp`).
- **Plano:** `tools/build_ciudad.py` regenera `js/plano-data.js` desde OpenStreetMap.
- **Imagen para compartir:** `tools/og.html` genera `assets/img/og.jpg` (las instrucciones están en el archivo).
- **Fuente:** `assets/fonts/recursive-latin.woff2` está recortada a los caracteres del español. Si hace falta otro carácter, se regenera desde la fuente completa con:
  `python3 -m fontTools.subset Recursive.woff2 --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+20AC,U+2190-2193,U+2212" --layout-features='*' --flavor=woff2 --output-file=assets/fonts/recursive-latin.woff2`
  y se actualiza el `unicode-range` en `css/fonts.css`.

## Identidad
- **Concepto:** el plano de La Plata. La cuadrícula, las diagonales y Plaza Moreno son el único recurso gráfico.
- **Logo:** nueve manzanas cortadas por las diagonales y, en el centro, Plaza Moreno en ladrillo. Es el símbolo `#mark` de `index.html`.
- **Paleta:** crema `#f1ebe0`, tinta `#1d1c19`, ladrillo `#c2462a`, Bosque `#1f3a2c`.
- **Tipografía:** [Recursive](https://www.recursive.design) (OFL), en tres voces: sans, mono y manuscrita.
- La guía completa, con el porqué de cada decisión, está en [`docs/`](docs/).

## Publicación (Vercel)
- Cada push a `main` se publica solo. `.vercelignore` deja afuera `docs/`, `tools/` y `discord/`.
- `vercel.json` define la caché: fuentes y librerías por un año (si se reemplazan, cambiarles el nombre), imágenes por una semana y CSS/JS por una hora.
- Al cambiar CSS o JS, subir el `?v=` en `index.html` para que el cambio se vea al instante.

## Librerías
GSAP 3 con ScrollTrigger y SplitText, para las animaciones de entrada. Están en `assets/vendor/`, sin CDN. El scroll es el nativo del navegador.

## Licencia
El código es [MIT](LICENSE). El nombre, el logo y la identidad de La Plata Dev, y las fotos de los miembros, no están incluidos en la licencia.

---

Mapa: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).
