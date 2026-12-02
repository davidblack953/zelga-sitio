/* Filtros del catálogo: muestran y ocultan lo que el servidor ya mandó,
   así el HTML completo queda disponible para el buscador. */
const form = document.getElementById('filtros');
const lista = document.getElementById('resultados');
const vacio = document.getElementById('sin-resultados');
const cuenta = document.getElementById('cuenta-resultados');
const orden = document.getElementById('orden');
const rango = document.getElementById('max');
const salida = document.getElementById('max-salida');

const items = [...lista.children];
const boton = document.getElementById('abrir-filtros');
const nFiltros = document.getElementById('n-filtros');
const ver = document.getElementById('ver-piezas');
const barra = document.getElementById('barra-resultados');
const enCelular = matchMedia('(max-width: 57.99rem)');

/* En el celular el panel arranca cerrado para que lo primero que se vea
   sean los productos. Sin JavaScript queda abierto, como siempre. */
form.dataset.plegable = '';
boton.hidden = false;
function abrirPanel(abrir) {
  boton.setAttribute('aria-expanded', String(abrir));
  form.toggleAttribute('data-abierto', abrir);
}
boton.addEventListener('click', () => abrirPanel(boton.getAttribute('aria-expanded') !== 'true'));

const params = new URLSearchParams(location.search);
params.getAll('cat').forEach((c) => {
  const casilla = document.getElementById(`cat-${c}`);
  if (casilla) casilla.checked = true;
});
if (params.get('q')) document.getElementById('q').value = params.get('q');
const casillaAcero = document.getElementById('acero');
if (casillaAcero && params.get('acero')) casillaAcero.checked = true;
if (params.get('max')) rango.value = params.get('max');
if (params.get('orden')) orden.value = params.get('orden');

const pintarSalida = () => { salida.textContent = `$${Number(rango.value).toFixed(0)}`; };

function aplicar() {
  const datos = new FormData(form);
  const cats = new Set(datos.getAll('cat'));
  const q = (datos.get('q') || '').toString().trim().toLowerCase();
  const max = Number(datos.get('max') || Infinity);
  const soloAcero = datos.has('acero');

  let visibles = 0;
  for (const li of items) {
    const ok =
      (!cats.size || cats.has(li.dataset.cat)) &&
      Number(li.dataset.precio) <= max &&
      (!q || li.dataset.busca.includes(q)) &&
      (!soloAcero || li.dataset.acero === '1');
    li.toggleAttribute('hidden', !ok);
    if (ok) visibles++;
  }

  const clave = {
    'precio-asc': (a, b) => Number(a.dataset.precio) - Number(b.dataset.precio),
    'precio-desc': (a, b) => Number(b.dataset.precio) - Number(a.dataset.precio),
    'nombre': (a, b) => a.dataset.nombre.localeCompare(b.dataset.nombre, 'es'),
    'relevancia': (a, b) => Number(a.dataset.orden) - Number(b.dataset.orden),
  }[orden.value];
  [...items].sort(clave).forEach((li) => lista.append(li));

  const piezas = visibles === 1 ? '1 pieza' : `${visibles} piezas`;
  const nombres = [...form.querySelectorAll('input[name="cat"]:checked')].map((c) => c.dataset.nombre);
  const resumen = [...nombres];
  if (soloAcero) resumen.push('acero inoxidable');
  if (q) resumen.push(`“${q}”`);
  if (max < Number(rango.max)) resumen.push(`hasta $${max}`);
  cuenta.textContent = resumen.length ? `${piezas} · ${resumen.join(', ')}` : piezas;

  const activos = cats.size + (soloAcero ? 1 : 0) + (q ? 1 : 0) + (max < Number(rango.max) ? 1 : 0);
  nFiltros.textContent = activos ? `(${activos})` : '';
  ver.textContent = visibles ? `Ver ${piezas}` : 'Sin resultados';
  vacio.toggleAttribute('hidden', visibles > 0);
  lista.toggleAttribute('hidden', visibles === 0);
  sincronizarUrl();
}

function sincronizarUrl() {
  const datos = new FormData(form);
  const p = new URLSearchParams();
  datos.getAll('cat').forEach((c) => p.append('cat', c));
  const q = (datos.get('q') || '').toString().trim();
  if (q) p.set('q', q);
  if (datos.has('acero')) p.set('acero', '1');
  if (rango.value !== rango.max) p.set('max', rango.value);
  if (orden.value !== 'relevancia') p.set('orden', orden.value);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

form.addEventListener('input', (e) => { if (e.target === rango) pintarSalida(); aplicar(); });
form.addEventListener('change', aplicar);
orden.addEventListener('change', aplicar);
/* El botón sigue funcionando sin JavaScript; con él, solo repinta. */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  aplicar();
  /* En el celular: cierra el panel y lleva a los resultados. */
  if (enCelular.matches) {
    abrirPanel(false);
    document.activeElement?.blur();
    barra.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
});
form.addEventListener('reset', () => setTimeout(() => { pintarSalida(); aplicar(); }));
document.getElementById('limpiar-vacio').addEventListener('click', () => form.reset());

pintarSalida();
aplicar();
