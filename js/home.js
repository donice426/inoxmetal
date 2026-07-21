/* =========================================
   INOX METAL INGENIERÍA - LÓGICA DE LA HOME
   Productos destacados, contador de estadísticas y
   carrusel de testimonios. Solo se incluye en index.html.
   Requiere store-data.js, include.js y site-ui.js.
   ========================================= */

document.addEventListener('includes:loaded', () => {

  /* ---------- CATEGORÍAS DESTACADAS (según lo más comprado) ---------- */
  const catGrid = document.getElementById('featuredCategoriesGrid');
  const catEmpty = document.getElementById('categoriesEmpty');

  // Imagen (mascota) que representa a cada categoría
  const CATEGORY_MASCOTS = {
    calderas: 'mascota-corte.png',
    apicola: 'mascota-inspeccion.png',
    inoxidable: 'mascota-medicion.png',
    fabricacion: 'mascota-planos.png',
  };

  function renderFeaturedCategories() {
    if (!catGrid) return;
    const categories = StoreData.getCategories();
    const products = StoreData.getProducts();
    const orders = StoreData.getOrders();
    const productCategory = (pid) => products.find(p => p.id === pid)?.categoryId;

    // Cuenta unidades vendidas por categoría a partir de los pedidos
    const sold = {};
    orders.forEach(o => (o.items || []).forEach(it => {
      const cid = productCategory(it.id);
      if (cid) sold[cid] = (sold[cid] || 0) + (it.qty || 1);
    }));

    const ranked = categories
      .map(c => ({ ...c, sold: sold[c.id] || 0 }))
      .filter(c => c.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);

    if (catEmpty) catEmpty.hidden = ranked.length !== 0;
    catGrid.hidden = ranked.length === 0;

    catGrid.innerHTML = ranked.map(c => {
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

  /* ---------- TARJETA DE PRODUCTO (reutilizable) ---------- */
  function categoryName(id) {
    return StoreData.getCategories().find(c => c.id === id)?.name || '';
  }

  function productCardHTML(p) {
    return `
      <div class="product-card">
        <div class="product-card__img">
          ${p.badge ? `<span class="product-card__badge">${p.badge}</span>` : ''}
          ${StoreData.productThumb(p)}
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${categoryName(p.categoryId)}</span>
          <h3 class="product-card__title">${p.name}</h3>
          <div class="product-card__price">${StoreData.formatPrice(p.price)}<small>${p.price === null ? 'Según especificaciones del proyecto' : 'Precio unitario, IVA incluido'}</small></div>
        </div>
        <div class="product-card__footer">
          ${p.price === null
            ? `<a class="btn-add-cart" href="https://wa.me/56992050142?text=${encodeURIComponent('Hola, quiero cotizar: ' + p.name)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>`
            : `<button class="btn-add-cart" data-id="${p.id}">Agregar al carrito</button>`}
        </div>
      </div>`;
  }

  /* ---------- OFERTAS / PROMOCIONES (productos con etiqueta "Oferta") ---------- */
  const ofertasGrid = document.getElementById('ofertasGrid');
  const ofertasEmpty = document.getElementById('ofertasEmpty');

  function renderOfertas() {
    if (!ofertasGrid) return;
    const ofertas = StoreData.getProducts().filter(p => (p.badge || '').toLowerCase() === 'oferta');

    if (ofertasEmpty) ofertasEmpty.hidden = ofertas.length !== 0;
    ofertasGrid.hidden = ofertas.length === 0;
    ofertasGrid.innerHTML = ofertas.slice(0, 8).map(productCardHTML).join('');
  }

  renderOfertas();

  /* ---------- PRODUCTOS DESTACADOS (según lo más comprado) ---------- */
  const grid = document.getElementById('productsGrid');
  const featuredEmpty = document.getElementById('featuredEmpty');

  function renderFeaturedProducts() {
    if (!grid) return;
    const products = StoreData.getProducts();
    const orders = StoreData.getOrders();

    // Unidades vendidas por producto a partir de los pedidos
    const sold = {};
    orders.forEach(o => (o.items || []).forEach(it => {
      sold[it.id] = (sold[it.id] || 0) + (it.qty || 1);
    }));

    // Los más comprados primero; solo los que tienen ventas
    const featured = products
      .map(p => ({ p, sold: sold[p.id] || 0 }))
      .filter(x => x.sold > 0)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 8)
      .map(x => x.p);

    // Muestra un estado vacío amable mientras no haya productos comprados
    if (featuredEmpty) featuredEmpty.hidden = featured.length !== 0;
    grid.hidden = featured.length === 0;
    grid.innerHTML = featured.map(productCardHTML).join('');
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
