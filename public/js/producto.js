/* Ficha de producto: cantidad y agregar al pedido.
   La galería cambia de vista con CSS, sin JavaScript. */
import { agregar, avisarEnVoz, celebrar } from './carrito.js';

const form = document.getElementById('form-agregar');
if (form) {
  const cant = document.getElementById('cant');
  const tope = Number(cant.max) || 20;

  document.getElementById('cant-menos').addEventListener('click', () => {
    cant.value = String(Math.max(1, Number(cant.value) - 1));
  });
  document.getElementById('cant-mas').addEventListener('click', () => {
    cant.value = String(Math.min(tope, Number(cant.value) + 1));
  });

  const confirmacion = document.createElement('p');
  confirmacion.setAttribute('role', 'status');
  confirmacion.className = 'nota';
  confirmacion.hidden = true;
  form.append(confirmacion);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = form.dataset;
    const variante = form.elements.variante?.value || '';
    const n = Math.max(1, Math.min(tope, Number(cant.value) || 1));

    agregar({
      sku: d.sku,
      nombre: d.nombre,
      precio: Number(d.precio),
      url: d.url,
      img: d.img || '',
      variante,
    }, n);

    const detalle = variante ? `${d.nombre} (${variante})` : d.nombre;
    confirmacion.hidden = false;
    confirmacion.replaceChildren(document.createTextNode(`Listo: ${n} × ${detalle} en tu pedido. `));
    const a = document.createElement('a');
    a.href = '/pedido/';
    a.textContent = 'Revisar el pedido';
    confirmacion.append(a);
    avisarEnVoz(`Se agregó ${detalle} al carrito.`);
    const visible = [...document.querySelectorAll('.galeria-marco > .foto > img')].find((i) => i.getClientRects().length);
    celebrar(visible);
  });
}

/* Lupa: con mouse, la foto se amplía siguiendo el puntero. */
const marco = document.querySelector('.galeria-marco');
if (marco && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  marco.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = marco.getBoundingClientRect();
    marco.style.setProperty('--lupa-x', `${((e.clientX - r.left) / r.width) * 100}%`);
    marco.style.setProperty('--lupa-y', `${((e.clientY - r.top) / r.height) * 100}%`);
    marco.classList.add('lupa');
  });
  marco.addEventListener('pointerleave', () => marco.classList.remove('lupa'));
}
