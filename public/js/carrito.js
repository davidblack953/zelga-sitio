/* Carrito: estado en localStorage + panel lateral.
   Cada línea guarda todo lo que necesita para mostrarse, así el carrito
   no depende del catálogo y sobrevive a que un producto cambie o se borre. */

const CLAVE = 'zelga.carrito.v2';

const fmt = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' });
export const money = (n) => fmt.format(n);

export const CONFIG = {
  whatsapp: document.body.dataset.whatsapp || '',
  tienda: document.body.dataset.tienda || 'la tienda',
};

/* localStorage puede fallar (modo privado, cuota): nunca romper la página. */
function leer() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    const datos = crudo ? JSON.parse(crudo) : [];
    return Array.isArray(datos) ? datos.filter((l) => l && l.sku && typeof l.precio === 'number') : [];
  } catch { return []; }
}
function guardar(lineas) {
  try { localStorage.setItem(CLAVE, JSON.stringify(lineas)); } catch { /* sesión sin almacenamiento */ }
}

let lineas = leer();

const idLinea = (sku, variante) => `${sku}|${variante ?? ''}`;

export const obtener = () => lineas.slice();
export const cuenta = () => lineas.reduce((n, l) => n + l.cant, 0);
export const total = () => lineas.reduce((s, l) => s + l.precio * l.cant, 0);

function avisar() {
  guardar(lineas);
  document.dispatchEvent(new CustomEvent('carrito:cambio'));
}

export function agregar(item, cant = 1) {
  const existente = lineas.find((l) => idLinea(l.sku, l.variante) === idLinea(item.sku, item.variante));
  if (existente) existente.cant = Math.min(99, existente.cant + cant);
  else lineas.push({ ...item, variante: item.variante || '', cant: Math.min(99, Math.max(1, cant)) });
  avisar();
}

export function cambiarCantidad(sku, variante, cant) {
  const linea = lineas.find((l) => idLinea(l.sku, l.variante) === idLinea(sku, variante));
  if (!linea) return;
  if (cant <= 0) return quitar(sku, variante);
  linea.cant = Math.min(99, cant);
  avisar();
}

export function quitar(sku, variante) {
  lineas = lineas.filter((l) => idLinea(l.sku, l.variante) !== idLinea(sku, variante));
  avisar();
}

export function vaciar() { lineas = []; avisar(); }

/* --- Mensaje de WhatsApp --- */
export function textoPedido(datos = {}) {
  const partes = [`Hola ${CONFIG.tienda}, quiero hacer un pedido:`, ''];
  for (const l of lineas) {
    const v = l.variante ? ` (${l.variante})` : '';
    partes.push(`• ${l.cant} x ${l.nombre}${v} — ${money(l.precio * l.cant)}`);
  }
  partes.push('', `Total: ${money(total())}`);
  if (datos.nombre) partes.push('', `Nombre: ${datos.nombre}`);
  if (datos.telefono) partes.push(`Teléfono: ${datos.telefono}`);
  if (datos.entrega) partes.push(`Entrega: ${datos.entrega}`);
  if (datos.direccion) partes.push(`Dirección: ${datos.direccion}`);
  if (datos.notas) partes.push(`Notas: ${datos.notas}`);
  return partes.join('\n');
}

export const enlaceWhatsApp = (texto) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

/* --- Hueco de foto, igual que el del servidor --- */
function hueco(url, alt) {
  const fig = document.createElement('figure');
  fig.className = 'foto';
  fig.style.setProperty('--ratio', '1');
  if (url) {
    const img = document.createElement('img');
    img.src = url;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    fig.append(img);
  }
  return fig;
}

/* --- Panel lateral --- */
function pintarDialogo() {
  const lista = document.getElementById('carrito-lista');
  const pie = document.getElementById('carrito-pie');
  if (!lista || !pie) return;

  lista.replaceChildren();

  if (!lineas.length) {
    const vacio = document.createElement('p');
    vacio.className = 'aviso';
    vacio.textContent = 'Todavía no has agregado nada. Mirá el catálogo y volvé.';
    lista.append(vacio);
  }

  lineas.forEach((l, i) => {
    const li = document.createElement('li');
    li.className = 'linea';
    li.style.viewTransitionName = `linea-${i}`;
    li.append(hueco(l.img, l.nombre));

    const info = document.createElement('div');
    info.className = 'linea-info';
    const nom = document.createElement('strong');
    if (l.url) {
      const a = document.createElement('a');
      a.href = l.url;
      a.textContent = l.nombre;
      a.style.textDecoration = 'none';
      nom.append(a);
    } else {
      nom.textContent = l.nombre;
    }
    const det = document.createElement('span');
    det.textContent = l.variante ? `${l.variante} · ${money(l.precio)}` : money(l.precio);
    info.append(nom, det);

    const ctr = document.createElement('div');
    ctr.className = 'linea-controles';

    const monto = document.createElement('span');
    monto.className = 'precio';
    monto.textContent = money(l.precio * l.cant);

    const cant = document.createElement('div');
    cant.className = 'cantidad';
    const menos = document.createElement('button');
    menos.type = 'button';
    menos.className = 'b-icono';
    menos.textContent = '−';
    menos.setAttribute('aria-label', `Quitar una unidad de ${l.nombre}`);
    const valor = document.createElement('span');
    valor.textContent = String(l.cant);
    valor.style.minInlineSize = '1.5rem';
    valor.style.textAlign = 'center';
    const mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'b-icono';
    mas.textContent = '+';
    mas.setAttribute('aria-label', `Agregar una unidad de ${l.nombre}`);

    menos.addEventListener('click', () => conTransicion(() => cambiarCantidad(l.sku, l.variante, l.cant - 1)));
    mas.addEventListener('click', () => conTransicion(() => cambiarCantidad(l.sku, l.variante, l.cant + 1)));
    cant.append(menos, valor, mas);

    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'b-texto';
    borrar.textContent = 'Quitar';
    borrar.setAttribute('aria-label', `Quitar ${l.nombre} del carrito`);
    borrar.addEventListener('click', () => conTransicion(() => quitar(l.sku, l.variante)));

    ctr.append(monto, cant, borrar);
    li.append(info, ctr);
    lista.append(li);
  });

  pie.querySelector('[data-total]').textContent = money(total());
  pie.querySelectorAll('[data-necesita-items]').forEach((el) => {
    el.toggleAttribute('hidden', lineas.length === 0);
  });
}

/* Las transiciones de vista son una mejora: sin soporte, actualizar directo. */
export function conTransicion(actualizar) {
  if (document.startViewTransition) document.startViewTransition(actualizar);
  else actualizar();
}

function pintarInsignia() {
  const n = cuenta();
  document.querySelectorAll('[data-carrito-boton]').forEach((b) => {
    b.dataset.vacio = n === 0 ? 'true' : 'false';
    const num = b.querySelector('.cuenta');
    if (num) num.textContent = String(n);
    b.setAttribute('aria-label', n === 0 ? 'Carrito, vacío' : `Carrito, ${n} ${n === 1 ? 'pieza' : 'piezas'}`);
  });
}

/* Respuesta visible al agregar: la foto vuela al carrito y el carrito
   da un pequeño salto. Con "reducir movimiento" no vuela: el carrito
   solo cambia de color un instante. */
const reducido = matchMedia('(prefers-reduced-motion: reduce)');
export function celebrar(img) {
  const destino = [...document.querySelectorAll('[data-carrito-boton]')]
    .find((b) => b.getClientRects().length && b.getBoundingClientRect().width);
  if (!destino) return;
  const salto = () => destino.animate(
    reducido.matches
      ? [{ backgroundColor: 'var(--girasol)' }, { backgroundColor: 'transparent' }]
      : [{ scale: 1 }, { scale: 1.22 }, { scale: .94 }, { scale: 1 }],
    { duration: reducido.matches ? 700 : 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
  if (reducido.matches || !img || !img.getClientRects().length) { salto(); return; }

  const o = img.getBoundingClientRect();
  const d = destino.getBoundingClientRect();
  const lado = Math.min(o.width, o.height, 220);
  const copia = img.cloneNode();
  copia.removeAttribute('style');
  Object.assign(copia.style, {
    position: 'fixed', zIndex: 9999, pointerEvents: 'none', objectFit: 'cover',
    left: `${o.left + (o.width - lado) / 2}px`, top: `${o.top + (o.height - lado) / 2}px`,
    width: `${lado}px`, height: `${lado}px`, borderRadius: '50%',
    boxShadow: '0 18px 40px -14px rgb(0 0 0 / .5)', viewTransitionName: 'none',
  });
  copia.alt = '';
  document.body.append(copia);
  const dx = d.left + d.width / 2 - (o.left + o.width / 2);
  const dy = d.top + d.height / 2 - (o.top + o.height / 2);
  copia.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * .55}px, ${dy * .55 - 60}px) scale(.55)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: .2 },
  ], { duration: 750, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished
    .then(() => { copia.remove(); salto(); }, () => copia.remove());
}

/* Región cortés compartida para confirmar acciones. */
let region;
export function avisarEnVoz(texto) {
  if (!region) {
    region = document.createElement('p');
    region.setAttribute('role', 'status');
    region.className = 'visually-hidden';
    document.body.append(region);
  }
  region.textContent = '';
  setTimeout(() => { region.textContent = texto; }, 60);
}

export function iniciarCarrito() {
  const dlg = document.getElementById('carrito');

  // Respaldo de cierre al tocar fuera donde no hay soporte de closedby
  if (dlg && !('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', (ev) => {
      if (ev.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const dentro = r.top <= ev.clientY && ev.clientY <= r.top + r.height &&
                     r.left <= ev.clientX && ev.clientX <= r.left + r.width;
      if (!dentro) dlg.close();
    });
  }

  // Botones "Agregar" de las tarjetas, en cualquier página
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest?.('[data-agregar]');
    if (!btn) return;
    const d = btn.dataset;
    agregar({
      sku: d.sku,
      nombre: d.nombre,
      precio: Number(d.precio),
      url: d.url || '',
      img: d.img || '',
      variante: d.variante || '',
    }, Number(d.cant) || 1);
    avisarEnVoz(`Se agregó ${d.nombre} al carrito.`);

    /* En la tarjeta: la foto vuela y el botón confirma por un momento. */
    celebrar(btn.closest('.card')?.querySelector('.foto > img'));
    if (!btn.dataset.texto) btn.dataset.texto = btn.textContent;
    btn.textContent = 'Agregado ✓';
    btn.classList.add('agregado');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = btn.dataset.texto; btn.classList.remove('agregado'); }, 1600);
  });

  document.addEventListener('carrito:cambio', () => { pintarInsignia(); pintarDialogo(); });
  pintarInsignia();
  pintarDialogo();
}
