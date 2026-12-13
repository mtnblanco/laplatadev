# La Plata Dev

Comunidad para devs, diseñadores y curiosos de La Plata y alrededores.

Sitio estático (HTML + CSS + JS, sin build). Para verlo:

```bash
python3 -m http.server 4377   # y abrir http://localhost:4377
```

## Identidad
- **Concepto:** el plano de La Plata. La cuadrícula, las diagonales y Plaza Moreno son el único recurso gráfico.
- **Logo:** nueve manzanas cortadas por las diagonales; en el centro, Plaza Moreno en ladrillo. Es el símbolo `#mark` en `index.html`; el favicon está en `assets/img/favicon.svg`.
- **Paleta:** crema `#f1ebe0`, tinta `#1d1c19`, ladrillo `#c2462a`, Bosque `#1f3a2c`.
- **Tipografía:** [Recursive](https://www.recursive.design) (OFL), en tres voces: sans, mono y manuscrita. Está en `assets/fonts/`.
- La guía completa, con el porqué de cada decisión, está en `docs/`.

## Dónde se edita
- `js/data.js`: links, encuentros, canales, miembros y preguntas. Un link en `"#"` oculta su botón.
- `css/styles.css`: los colores van en `:root`.
- `index.html`: los textos de las secciones.
- `tools/build_ciudad.py`: regenera `js/plano-data.js` desde OpenStreetMap.
- `tools/fetch_avatars.sh`: baja las fotos de perfil de X de los miembros y las pasa a WebP de 240 px (necesita `cwebp`).
- `assets/fonts/recursive-latin.woff2` está recortada a los caracteres del español. Si hace falta otro carácter, se vuelve a generar desde la fuente completa con:
  `python3 -m fontTools.subset Recursive.woff2 --unicodes="U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+20AC,U+2190-2193,U+2212" --layout-features='*' --flavor=woff2 --output-file=assets/fonts/recursive-latin.woff2`
  y se actualiza el `unicode-range` en `css/fonts.css`.

## Librerías (en `assets/vendor/`, sin CDN)
- GSAP 3 + ScrollTrigger + SplitText: animaciones de entrada. El scroll es el nativo del navegador.

Mapa: © colaboradores de OpenStreetMap (ODbL).

## Publicación (Vercel)
- Cada push a `main` se publica solo. `.vercelignore` deja afuera `docs/`, `tools/` y `discord/`.
- `vercel.json` define la caché: fuentes y librerías por un año (si se reemplazan, cambiarles el nombre), imágenes por una semana y CSS/JS por una hora.
- Al cambiar CSS o JS, subir el `?v=` en `index.html` para que el cambio se vea al instante.

