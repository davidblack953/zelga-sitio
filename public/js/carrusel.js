/* Carrusel con desplazamiento nativo y "snap" (modern-web-guidance: carousel).
   El script solo conecta los botones, los marcadores y el aviso para lectores
   de pantalla; sin JavaScript se sigue pudiendo deslizar.
   Navegación finita: con varias piezas a la vista, "estacionar" la primera o
   la última para hacer un lazo dejaría huecos en los extremos. */
const reducido = matchMedia('(prefers-reduced-motion: reduce)');

for (const raiz of document.querySelectorAll('[data-carrusel]')) {
  const pista = raiz.querySelector('.carrusel-pista');
  const slides = [...pista.children];
  const anterior = raiz.querySelector('[data-direction="previous"]');
  const siguiente = raiz.querySelector('[data-direction="next"]');
  const estado = raiz.querySelector('[role="status"]');
  const nav = raiz.querySelector('.carrusel-marcadores');

  const marcadores = slides.map((slide, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carrusel-marcador';
    b.setAttribute('aria-label', slide.dataset.markerName || `Pieza ${i + 1}`);
    b.addEventListener('click', () => irA(i));
    nav.append(b);
    return b;
  });

  let pendiente = null;   // destino pedido por un clic, mientras el scroll viaja
  let asentado = null;    // última pieza en la que se asentó el scroll
  let primera = true;

  const centro = (el) => {
    const r = el.getBoundingClientRect();
    return r.left + r.width / 2;
  };
  const actual = () => {
    const c = centro(pista);
    let mejor = 0, dist = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(centro(s) - c);
      if (d < dist) { dist = d; mejor = i; }
    });
    return mejor;
  };
  const marcar = (i) => {
    marcadores.forEach((m, k) => {
      if (k === i) m.setAttribute('aria-current', 'true');
      else m.removeAttribute('aria-current');
    });
  };

  function irA(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    pendiente = i;
    marcar(i);
    pista.scrollBy({
      left: centro(slides[i]) - centro(pista),
      behavior: reducido.matches ? 'auto' : 'smooth',
    });
  }

  anterior.addEventListener('click', () => irA((pendiente ?? actual()) - 1));
  siguiente.addEventListener('click', () => irA((pendiente ?? actual()) + 1));

  /* Marcador activo en vivo, como mucho una vez por cuadro. */
  let cuadro = 0;
  pista.addEventListener('scroll', () => {
    if (pendiente !== null || cuadro) return;
    cuadro = requestAnimationFrame(() => { cuadro = 0; marcar(actual()); });
  }, { passive: true });

  /* Al asentarse: botones al día y aviso "Pieza N de M". */
  function asentar() {
    const i = actual();
    if (pendiente !== null && i !== pendiente && Math.abs(centro(slides[pendiente]) - centro(pista)) > 2) return;
    pendiente = null;
    marcar(i);
    const enfocado = document.activeElement;
    anterior.disabled = i === 0;
    siguiente.disabled = i === slides.length - 1;
    if (enfocado === anterior && anterior.disabled) siguiente.focus();
    if (enfocado === siguiente && siguiente.disabled) anterior.focus();
    if (!primera && i !== asentado) estado.textContent = `Pieza ${i + 1} de ${slides.length}`;
    asentado = i;
    primera = false;
  }

  if ('onscrollend' in window) {
    pista.addEventListener('scrollend', asentar);
  } else {
    let t;
    pista.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(asentar, 120); }, { passive: true });
  }
  /* En pantallas anchas arranca en la tercera pieza, para que no quede
     media pista vacía a la izquierda. Salto instantáneo y sin aviso. */
  const visibles = pista.clientWidth / slides[0].getBoundingClientRect().width;
  if (visibles > 2.5 && slides.length > 3) {
    pista.style.scrollBehavior = 'auto';
    pista.scrollLeft += centro(slides[2]) - centro(pista);
    pista.style.scrollBehavior = '';
  }
  asentar();
}
