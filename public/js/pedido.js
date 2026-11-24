/* Pedido: resumen del carrito y armado del mensaje de WhatsApp. */
import { obtener, cuenta, total, money, textoPedido, enlaceWhatsApp } from './carrito.js';

const lista = document.getElementById('resumen-lista');
const form = document.getElementById('form-pedido');
const avisoVacio = document.getElementById('aviso-vacio');

function pintarResumen() {
  const items = obtener();
  lista.replaceChildren();

  if (!items.length) {
    const li = document.createElement('li');
    li.textContent = 'Todavía no hay piezas en el pedido.';
    li.style.color = 'var(--texto-suave)';
    lista.append(li);
  }

  for (const l of items) {
    const li = document.createElement('li');
    const nombre = document.createElement('span');
    nombre.className = 'nombre';
    nombre.textContent = l.variante
      ? `${l.cant} × ${l.nombre} (${l.variante})`
      : `${l.cant} × ${l.nombre}`;
    const monto = document.createElement('span');
    monto.className = 'monto';
    monto.textContent = money(l.precio * l.cant);
    li.append(nombre, monto);
    lista.append(li);
  }

  document.getElementById('resumen-piezas').textContent = String(cuenta());
  document.getElementById('resumen-total').textContent = money(total());
  avisoVacio.toggleAttribute('hidden', items.length > 0);
}

/* La dirección solo se pide, y solo es obligatoria, cuando hay envío. */
const campoDireccion = document.getElementById('campo-direccion');
const direccion = document.getElementById('direccion');
function sincronizarEntrega() {
  const envio = document.getElementById('entrega-envio').checked;
  campoDireccion.toggleAttribute('hidden', !envio);
  direccion.required = envio;
  if (!envio) direccion.setCustomValidity('');
}
form.querySelectorAll('input[name="entrega"]').forEach((r) => r.addEventListener('change', sincronizarEntrega));
sincronizarEntrega();

/* Mensaje propio en lugar del del navegador, para el campo con formato. */
const telefono = document.getElementById('telefono');
telefono.addEventListener('invalid', () => {
  telefono.setCustomValidity(telefono.value.trim()
    ? 'Escribí el teléfono con 8 dígitos, solo números.'
    : 'Necesitamos un teléfono para confirmarte el pedido.');
});
telefono.addEventListener('input', () => telefono.setCustomValidity(''));

const errorPedido = document.createElement('p');
errorPedido.className = 'error-msg';
errorPedido.style.display = 'none';
errorPedido.setAttribute('role', 'status');
document.getElementById('enviar').before(errorPedido);

/* El navegador valida y enfoca el primer campo con problema; acá solo se arma el enlace. */
form.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!obtener().length) {
    errorPedido.style.display = 'flex';
    errorPedido.textContent = 'Tu pedido está vacío: agregá al menos una pieza antes de mandarlo.';
    avisoVacio.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  errorPedido.style.display = 'none';

  const datos = new FormData(form);
  const texto = textoPedido({
    nombre: datos.get('nombre'),
    telefono: datos.get('telefono'),
    entrega: datos.get('entrega'),
    direccion: datos.get('direccion'),
    notas: datos.get('notas'),
  });

  // encodeURIComponent escapa lo que escribió la persona; nada se inyecta en el DOM.
  window.open(enlaceWhatsApp(texto), '_blank', 'noopener');
});

document.addEventListener('carrito:cambio', pintarResumen);
pintarResumen();
