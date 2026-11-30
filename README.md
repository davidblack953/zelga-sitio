# Zelga online store

Sitio de la tienda, hecho con Astro. Cada producto es un archivo, y la dueña
los edita desde un panel que corre en el navegador.

Sin base de datos, sin servidor, sin WordPress. El resultado son páginas HTML
estáticas que se pueden publicar gratis.

---

## Correrlo en tu máquina

```sh
npm install      # también deja listo el panel de administración
npm run dev      # http://localhost:4321
```

Hace falta **Node 22.23.4 o más nuevo** (`node -v` para ver cuál tenés).
Si no lo tenés, se baja de [nodejs.org](https://nodejs.org) — la versión LTS.
Para el panel de administración hace falta además **git** ([git-scm.com](https://git-scm.com)).

## El panel de administración

### Primero: inicializar el repositorio (una sola vez)

El panel exige que la carpeta sea la raíz de un repositorio git — comprueba
que exista `.git/` y, si no está, dice que la carpeta seleccionada no es un
repositorio. Desde la carpeta del proyecto:

```sh
git init -b main
git add .
git commit -m "Sitio inicial"
```

Hace falta tener git instalado ([git-scm.com](https://git-scm.com), en Windows
el instalador deja todo listo). Igual se va a necesitar más adelante para
publicar el sitio.

### Después: abrir el panel

Con `npm run dev` corriendo, abrí **http://localhost:4321/admin/** en **Chrome
o Edge** y elegí **«Work with Local Repository»**. El navegador va a pedir
permiso para acceder a una carpeta: señalá la raíz de este proyecto.

A partir de ahí, lo que se edite en el panel se guarda directo en los archivos
de `src/`, y la página se recarga sola.

Tres cosas que conviene saber:

- **No hace falta GitHub ni ninguna cuenta para trabajar así.** Sveltia no se
  conecta a ningún repositorio remoto en este modo; ni siquiera necesita que
  exista uno.
- **Tiene que ser Chrome o Edge.** El modo local usa la File System Access API,
  que Firefox y Safari no implementan. No es un capricho de Sveltia: el
  navegador es quien da o niega el permiso para escribir en la carpeta.
- **Cuando el sitio se publique**, la dueña va a entrar al mismo `/admin/` pero
  desde el dominio real, y ahí sí va a iniciar sesión con GitHub. Eso se
  configura al momento de publicar (ver más abajo).

### Qué puede editar

| En el panel | Qué cambia |
|---|---|
| **Productos** | Cada pieza: nombre, foto, precio, categoría, descripción, material, medida, existencias, colores o tallas, etiqueta y orden |
| **Configuración → Portada** | Titular, párrafo, foto grande, sellos y los tres pasos de «Cómo comprar» |
| **Configuración → Datos de la tienda** | Nombre, número de WhatsApp, TikTok y los textos del pie |

El interruptor **Publicado** de cada producto lo saca de la tienda sin
borrarlo, que es lo que se ocupa cuando algo se agota por un tiempo.

---

## Cómo está armado

```
src/
  content/productos/*.md    una pieza por archivo; el panel escribe aquí
  data/portada.json         textos de la página de inicio
  data/ajustes.json         WhatsApp, nombre de la tienda, pie
  data/categorias.json      las cinco categorías
  components/               tarjeta de producto, cabecera, pie, hueco de foto
  layouts/Base.astro        el armazón de todas las páginas
  pages/                    inicio, catálogo, pedido y una página por producto
  styles/zelga.css          toda la hoja de estilos
public/
  admin/config.yml          qué campos ve la dueña en el panel
  js/                       carrito, filtros y formulario de pedido
  fonts/                    las dos tipografías, servidas desde el sitio
  img/                      las fotos que suba desde el panel
```

**Cada producto tiene su propia página** (`/productos/collar-girasol/`), armada
en la compilación. Eso importa para que Google indexe las piezas: el catálogo
viaja en el HTML, no lo arma JavaScript después.

**Los filtros del catálogo** no piden nada al servidor: las doce tarjetas ya
están en la página y el filtro solo muestra y oculta. Rápido, y el buscador
igual las ve todas.

**El carrito** guarda en cada línea lo que necesita para mostrarse (nombre,
precio, foto, enlace). No consulta el catálogo, así que un producto que cambie
o se borre no rompe el carrito de nadie que lo tenga abierto.

---

## Cambiar el número de WhatsApp

Desde el panel, en **Configuración → Datos de la tienda**. O a mano en
`src/data/ajustes.json`. Va con código de país y sin signos: `50370000000`.

## Poner fotos reales

Desde el panel, en el campo **Foto** de cada producto: se sube y queda en
`public/img/`. Mientras no haya foto, se dibuja una ilustración de respaldo.

Lo que ya está resuelto en el código, según la guía `optimize-image-priority`:
la foto de la portada lleva `fetchpriority="high"` y carga sin diferir, porque
es la que define el LCP; todas las demás llevan `loading="lazy"` y
`decoding="async"`; y todas llevan `width` y `height` para que la página no
salte al cargar.

Lo ideal son fotos verticales (proporción 4:5), a unos 1200 px de ancho, en
AVIF o WebP.

---

## Para publicarlo gratis, cuando llegue el momento

1. Subir el proyecto a un repositorio de GitHub.
2. En `public/admin/config.yml`, cambiar `repo: usuario/zelga-sitio` por el
   repositorio real.
3. Conectar el repositorio a Cloudflare Pages. Comando de compilación:
   `npm run build`. Carpeta de salida: `dist`.
4. Apuntar el dominio al sitio.
5. Para que la dueña edite desde el dominio y no solo desde una computadora,
   hace falta un autenticador de GitHub (un Worker de Cloudflare, gratis).
   Hasta que eso exista, el panel sigue funcionando en modo local.

## Lo que falta

1. **Fotos reales.** Es el cambio que más va a mover la aguja.
2. **Textos y precios de verdad**, en lugar de los de muestra.
3. **El logo real** en lugar del logotipo tipográfico.
4. **Páginas sueltas**: Nosotros, preguntas frecuentes, cambios y envíos.
