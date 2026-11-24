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

const params = new URLSearchParams(location.search);
params.getAll('cat').forEach((c) => {
  const casilla = document.getElementById(`cat-${c}`);
  if (casilla) casilla.checked = true;
});
if (params.get('q')) document.getElementById('q').value = params.get('q');
if (params.get('max')) rango.value = params.get('max');
if (params.get('orden')) orden.value = params.get('orden');

const pintarSalida = () => { salida.textContent = `$${Number(rango.value).toFixed(0)}`; };

function aplicar() {
  const datos = new FormData(form);
  const cats = new Set(datos.getAll('cat'));
  const q = (datos.get('q') || '').toString().trim().toLowerCase();
  const max = Number(datos.get('max') || Infinity);

  let visibles = 0;
  for (const li of items) {
    const ok =
      (!cats.size || cats.has(li.dataset.cat)) &&
      Number(li.dataset.precio) <= max &&
      (!q || li.dataset.busca.includes(q));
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

  cuenta.textContent = visibles === 1 ? '1 pieza' : `${visibles} piezas`;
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
  if (rango.value !== rango.max) p.set('max', rango.value);
  if (orden.value !== 'relevancia') p.set('orden', orden.value);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

form.addEventListener('input', (e) => { if (e.target === rango) pintarSalida(); aplicar(); });
form.addEventListener('change', aplicar);
orden.addEventListener('change', aplicar);
/* El botón sigue funcionando sin JavaScript; con él, solo repinta. */
form.addEventListener('submit', (e) => { e.preventDefault(); aplicar(); });
form.addEventListener('reset', () => setTimeout(() => { pintarSalida(); aplicar(); }));
document.getElementById('limpiar-vacio').addEventListener('click', () => form.reset());

pintarSalida();
aplicar();
