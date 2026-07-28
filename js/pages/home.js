/* =========================================
   INOX METAL INGENIERÍA - LÓGICA DE LA HOME
   Categorías destacadas, ofertas, productos destacados y carrusel de
   testimonios. Solo se incluye en index.html.
   Lee los datos vía Inox.store (asíncrono).
   ========================================= */

document.addEventListener('includes:loaded', async () => {

  // Carga los datos una sola vez y los comparte entre los bloques.
  const [categories, products, orders] = await Promise.all([
    Inox.store.categories.getAll(),
    Inox.store.products.getAll(),
    Inox.store.orders.getAll(),
  ]);

  /* ---------- CATEGORÍAS DESTACADAS (según lo más comprado) ---------- */
  const catGrid = document.getElementById('featuredCategoriesGrid');
  const catEmpty = document.getElementById('categoriesEmpty');

  // Imagen (mascota) que representa a cada categoría
  const CATEGORY_MASCOTS = {
    apicola: 'mascota-inspeccion.png',
    cerveza: 'mascota-engranaje.png',
    inoxidable: 'mascota-medicion.png',
  };

  function renderFeaturedCategories() {
    if (!catGrid) return;
    const productCategory = (pid) => (products.find((p) => p.id === pid) || {}).categoryId;

    // Cuenta unidades vendidas por categoría a partir de los pedidos
    const sold = {};
    orders.forEach((o) => (o.items || []).forEach((it) => {
      const cid = productCategory(it.id);
      if (cid) sold[cid] = (sold[cid] || 0) + (it.qty || 1);
    }));

    const ranked = categories
      .map((c) => ({ ...c, sold: sold[c.id] || 0 }))
      .filter((c) => c.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);

    if (catEmpty) catEmpty.hidden = ranked.length !== 0;
    catGrid.hidden = ranked.length === 0;

    catGrid.innerHTML = ranked.map((c) => {
      const mascot = CATEGORY_MASCOTS[c.id];
      const media = mascot
        ? `<img src="img/mascota/${mascot}" alt="${c.name}" loading="lazy">`
        : `<span>${c.icon}</span>`;
      return `
        <a href="productos.html?cat=${c.id}" class="categoria-card">
          <div class="categoria-card__img">${media}</div>
          <h3>${c.name}</h3>
          <p class="categoria-card__desc">${c.desc || ''}</p>
          <span class="categoria-card__link">Ver más <i>→</i></span>
        </a>`;
    }).join('');
  }
  renderFeaturedCategories();

  /* ---------- OFERTAS / PROMOCIONES (productos con etiqueta "Oferta") ---------- */
  const ofertasGrid = document.getElementById('ofertasGrid');
  const ofertasEmpty = document.getElementById('ofertasEmpty');

  function renderOfertas() {
    if (!ofertasGrid) return;
    const ofertas = products.filter((p) => (p.badge || '').toLowerCase() === 'oferta');

    if (ofertasEmpty) ofertasEmpty.hidden = ofertas.length !== 0;
    ofertasGrid.hidden = ofertas.length === 0;
    ofertasGrid.innerHTML = ofertas.slice(0, 8)
      .map((p) => Inox.components.productCardHTML(p, categories))
      .join('');
  }
  renderOfertas();

  /* ---------- PRODUCTOS DESTACADOS (según lo más comprado) ---------- */
  const grid = document.getElementById('productsGrid');
  const featuredEmpty = document.getElementById('featuredEmpty');

  function renderFeaturedProducts() {
    if (!grid) return;

    // Unidades vendidas por producto a partir de los pedidos
    const sold = {};
    orders.forEach((o) => (o.items || []).forEach((it) => {
      sold[it.id] = (sold[it.id] || 0) + (it.qty || 1);
    }));

    // Los más comprados primero; solo los que tienen ventas
    const featured = products
      .map((p) => ({ p, sold: sold[p.id] || 0 }))
      .filter((x) => x.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 8)
      .map((x) => x.p);

    if (featuredEmpty) featuredEmpty.hidden = featured.length !== 0;
    grid.hidden = featured.length === 0;
    grid.innerHTML = featured.map((p) => Inox.components.productCardHTML(p, categories)).join('');
  }
  renderFeaturedProducts();

  /* ---------- CARRUSEL DE TESTIMONIOS ---------- */
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialDots = document.getElementById('testimonialDots');

  if (testimonialTrack && testimonialDots) {
    const testimonialSlides = testimonialTrack.children.length;
    let currentSlide = 0;

    for (let i = 0; i < testimonialSlides; i++) {
      const dot = document.createElement('button');
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goToSlide(i));
      testimonialDots.appendChild(dot);
    }

    function goToSlide(index) {
      currentSlide = index;
      testimonialTrack.style.transform = `translateX(-${index * 100}%)`;
      [...testimonialDots.children].forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    }

    setInterval(() => {
      goToSlide((currentSlide + 1) % testimonialSlides);
    }, 5000);
  }
});
