# La Plata Dev

Sitio estático (HTML + CSS + JS, sin build). Para verlo:

```bash
python3 -m http.server 4377   # y abrir http://localhost:4377
```

## Identidad
- **Concepto:** el plano fundacional de La Plata (1882). Las secciones se nombran como carteles de calle (Av. 1, Av. 7, Diag. 74, Plaza Moreno).
- **Logo:** nueve manzanas cortadas por las dos diagonales; en el cruce, Plaza Moreno en color ladrillo. Es el símbolo `#mark` en `index.html`; el favicon está en `assets/img/favicon.svg`.
- **Paleta:** crema (papel) `#f1ebe0`, tinta `#1d1c19`, ladrillo de la Catedral `#c2462a`, verde Bosque `#1f3a2c`, verde plaza `#7f9b5b`.
- **Tipografía:** una sola familia, [Recursive](https://www.recursive.design) (OFL), en tres voces: sans para títulos y texto, mono para datos y carteles, y casual itálica para las palabras destacadas. Está en `assets/fonts/`.

## Dónde se edita
- `js/data.js`: links, formatos, eventos, canales, comunidades hermanas, equipo y preguntas. Todo lo marcado `TODO` es de ejemplo.
- `css/styles.css`: los colores van en `:root`.
- `index.html`: los textos de las secciones.

## Librerías (en `assets/vendor/`, sin CDN)
- GSAP 3 + ScrollTrigger + SplitText: animaciones de entrada. El scroll es el nativo del navegador.
