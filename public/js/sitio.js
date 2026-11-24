/* Comportamiento compartido: polyfills condicionales, cabecera adaptable,
   estado "pegado", sincronización de ARIA en formularios y carrito. */
import { iniciarCarrito, enlaceWhatsApp, CONFIG } from './carrito.js';

/* --- 1. Polyfills, solo si falta soporte nativo --- */
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  try { await import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js'); } catch {}
}
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  try { await import('https://esm.run/invokers-polyfill'); } catch {}
}

/* --- 2. Página actual en la navegación --- */
/* La página actual ya viene marcada desde el servidor (aria-current). */

/* --- 3. Cabecera: en línea cuando la fila cabe, plegada cuando no.
       Sin punto de quiebre fijo: se mide la fila real. --- */
(function cabeceraAdaptable() {
  const header = document.querySelector('.site-header');
  const inner = header?.querySelector('.header-inner');
  const menu = document.getElementById('site-menu');
  if (!header || !inner || !menu) return;

  let anchoPrevio = 0;

  function sincronizar() {
    const estabaAbierto = menu.matches(':popover-open, .\\:popover-open');
    header.classList.add('is-measuring', 'is-wide');
    // Quitar el atributo deja la lista en el flujo, que es lo que hay que medir.
    menu.removeAttribute('popover');

    const cabe = inner.scrollWidth <= inner.clientWidth;
    header.classList.toggle('is-wide', cabe);

    if (!cabe) {
      menu.setAttribute('popover', 'auto');
      // Quitar el atributo cierra el popover: si seguía plegado, reabrirlo.
      if (estabaAbierto) { try { menu.showPopover(); } catch {} }
    }

    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  }

  function alCambiar() {
    const ancho = header.clientWidth;
    // En línea se remide siempre; plegado solo si la cabecera creció.
    if (header.classList.contains('is-wide') || ancho > anchoPrevio) sincronizar();
    anchoPrevio = ancho;
  }

  sincronizar();
  anchoPrevio = header.clientWidth;

  const ro = new ResizeObserver(alCambiar);
  ro.observe(header);
  ro.observe(menu);
})();

/* --- 4. Estado "pegado" donde no hay consultas de estado de scroll --- */
(function respaldoPegado() {
  if (CSS.supports('container-type', 'scroll-state')) return;
  const header = document.querySelector('.site-header');
  if (!header) return;
  const obs = new IntersectionObserver(
    ([e]) => header.classList.toggle('is-stuck', e.intersectionRatio < 1),
    { threshold: [1], rootMargin: '-1px 0px 0px 0px' },
  );
  obs.observe(header);
})();

/* --- 5. Puente entre :user-invalid y ARIA (los estilos no llegan al lector de pantalla) --- */
(function ariaFormularios() {
  const linkError = (el, mostrado) => {
    const id = el.dataset.error;
    if (!id) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((x) => x && x !== id);
    if (mostrado) ids.push(id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  // Una sola región cortés para toda la página.
  const anuncio = document.createElement('div');
  anuncio.setAttribute('aria-live', 'polite');
  anuncio.className = 'visually-hidden';
  document.body.append(anuncio);
  let temporizador;
  let campoAnunciado;

  const textoHablado = (nodo) => {
    const copia = nodo.cloneNode(true);
    copia.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copia.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copia.textContent.replace(/\s+/g, ' ').trim();
  };

  const anunciarError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const etiqueta = el.labels?.[0] ? `${textoHablado(el.labels[0])}: ` : '';
    clearTimeout(temporizador);
    anuncio.textContent = '';
    campoAnunciado = el;
    // Espera a que el lector termine de anunciar el campo que recibe el foco.
    temporizador = setTimeout(() => { anuncio.textContent = etiqueta + textoHablado(error); }, 500);
  };

  const marcados = new WeakSet();
  const anunciados = new WeakSet();

  const sincronizar = (el, anunciar = false) => {
    if (!el?.matches?.('input, select, textarea')) return;
    const invalido = el.matches(':user-invalid');
    if (invalido) {
      if (anunciar && !anunciados.has(el)) { anunciarError(el); anunciados.add(el); }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      marcados.add(el);
    } else if (marcados.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      marcados.delete(el);
      anunciados.delete(el);
      if (campoAnunciado === el) { clearTimeout(temporizador); anuncio.textContent = ''; }
    }
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => sincronizar(el));
  document.addEventListener('blur', (e) => sincronizar(e.target, true), true);
  document.addEventListener('input', (e) => { if (e.target.hasAttribute?.('aria-invalid')) sincronizar(e.target); });
  document.addEventListener('change', (e) => sincronizar(e.target, true), true);
  document.addEventListener('invalid', (e) => { anunciados.add(e.target); sincronizar(e.target); }, true);
  document.addEventListener('reset', (e) => {
    setTimeout(() => [...e.target.elements].forEach((el) => sincronizar(el)));
  }, true);
})();

/* --- 6. Botón flotante de WhatsApp --- */
document.querySelectorAll('[data-fab-whatsapp]').forEach((a) => {
  a.href = enlaceWhatsApp(`Hola ${CONFIG.tienda}, vengo del sitio web y tengo una consulta.`);
});

/* --- 7. Carrito --- */
iniciarCarrito();
