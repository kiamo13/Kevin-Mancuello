# Kevin Mancuello — Portfolio

Portfolio personal de Kevin Mancuello. Sitio estático construido en HTML, CSS y JavaScript.

**Dirección:** https://kiamo13.github.io/Kevin-Mancuello/ (en inglés, [en/](https://kiamo13.github.io/Kevin-Mancuello/en/)). El sitio se sirve desde la raíz del repo.

## Estructura

- `index.html`, `styles.css`, `script.js` y los demás `.js` de la raíz: la portada.
- `pedido.js` y `pedido.css`: el panel «Contame tu proyecto», que arma el mensaje de WhatsApp. El código `KM1…` del final lo lee una calculadora privada: si cambia el formato, hay que cambiarla también. Los precios no van en este repo, que es público. El envío por mail queda apagado mientras `SERVICIO` esté vacío en `pedido.js`.
- `casos/`: los ocho casos.
- `en/`: versión en inglés. Se genera con `python3 herramientas/ingles/traducir.py`; no se edita a mano.
- `assets/`: imágenes, videos, cómics y los CV en PDF.
- `cv/`: fuente de los CV (`node cv/build.js`, `node cv/build.js en`).
- `preview/`: la dirección anterior. Solo tiene páginas puente que llevan a la nueva; no borrarla, circula en el CV y en LinkedIn.
- `interaction-preview/`: variante experimental.

## Cambiar la dirección

1. `python3 herramientas/direccion.py https://kevinmancuello.pages.dev/` actualiza canonical, Open Graph, sitemap, robots, los CV y los puentes de `preview/`.
2. `node cv/build.js` y `node cv/build.js en` rehacen los PDF.

En Cloudflare Pages: sin comando de build y con `/` como carpeta de salida. `_redirects` ya lleva `/preview/` a la raíz.

## Avatar interactivo

El SVG se carga de forma inline para conservar sus capas. JavaScript añade una máscara radial animada que permite revelar una porción del cráneo siguiendo el cursor, con inercia y deformación orgánica. También incluye seguimiento de pupilas, parpadeo y sonrisa temporal.

## Publicar con GitHub Pages

El repositorio está preparado para GitHub Pages. Para habilitarlo:

1. Abrir **Settings → Pages**.
2. En **Build and deployment**, seleccionar **Deploy from a branch**.
3. Elegir la rama **main** y la carpeta **/(root)**.
4. Guardar.


## Pendiente de contenido

Las tarjetas marcadas como «Visuales del caso por incorporar» son espacios preparados para las imágenes, videos y material final de cada proyecto. No representan piezas finales.
