# Cómo contribuir

¡Gracias por sumarte! Todo cambio al sitio entra por pull request: hacés un fork, armás tu cambio en una rama y abrís el PR contra `main`. Cuando se mergea, se publica solo en [laplata.dev](https://www.laplata.dev).

Para algo grande, como una sección nueva o un cambio de diseño, abrí primero un issue o comentalo en el Discord, así lo charlamos antes de que le metas horas.

## Sumarte a "Gente que ya está"

Es la forma más fácil de hacer tu primer PR.

1. En `js/data.js`, agregá tu usuario de X al final de `members`, sin la arroba:
   ```js
   { x: "tuusuario" },
   ```
2. La foto: si tenés `cwebp` instalado, corré `sh tools/fetch_avatars.sh` y sumá al PR solo tu archivo de `assets/img/miembros/`. Si no, mandá el PR igual: mientras no haya foto se muestra tu inicial, y la bajamos nosotros al mergear.

## Correrlo local

Es un sitio estático, sin build ni dependencias:

```bash
python3 -m http.server 4377   # y abrir http://localhost:4377
```

## Antes de mandar el PR

- Probalo en una pantalla angosta (mobile) y en una ancha.
- Si tocaste `css/` o `js/`, subí el número de `?v=` en `index.html`.
- Si el cambio se ve, sumá una captura al PR.
- Textos en castellano rioplatense, cortos y sin clichés. Nada de fechas ni datos que no sean reales.
- Respetá la identidad: paleta, tipografía y el plano como único recurso gráfico. Está todo explicado en el `README.md` y en `docs/`.

## Convivencia

Las mismas normas del Discord: respeto, nada de spam y buena onda con quien recién arranca.
