/* =========================================
   INOX METAL INGENIERÍA - CATÁLOGO COMPLETO
   Filtro por categoría + búsqueda.
   Solo se incluye en productos.html.
   Requiere store-data.js, include.js y site-ui.js.
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const grid = document.getElementById('productsGrid');
  const filtersEl = document.getElementById('categoryFilters');
  const countEl = document.getElementById('resultsCount');
  const emptyState = document.getElementById('emptyState');
  const searchInput = document.getElementById('searchInput');

  const categories = StoreData.getCategories();
  const products = StoreData.getProducts();

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('cat') || 'all';
  let searchTerm = '';

  /* ---------- CHIPS DE CATEGORÍA ---------- */
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'filter-chip';
    btn.dataset.cat = cat.id;
    btn.textContent = `${cat.icon} ${cat.name}`;
    if (cat.id === activeCategory) btn.classList.add('is-active');
    filtersEl.appendChild(btn);
  });

  if (activeCategory === 'all') {
    filtersEl.querySelector('[data-cat="all"]').classList.add('is-active');
  } else {
    filtersEl.querySelector('[data-cat="all"]').classList.remove('is-active');
  }

  filtersEl.addEventListener('click', (e) => {
    if (!e.target.matches('.filter-chip')) return;
    activeCategory = e.target.dataset.cat;
    [...filtersEl.children].forEach(chip => chip.classList.toggle('is-active', chip === e.target));
    render();
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      render();
    });
  }

  function categoryName(id) {
    return categories.find(c => c.id === id)?.name || '';
  }

  function render() {
    let list = products;

    if (activeCategory !== 'all') {
      list = list.filter(p => p.categoryId === activeCategory);
    }
    if (searchTerm) {
      list = list.filter(p => p.name.toLowerCase().includes(searchTerm));
    }

    countEl.textContent = `${list.length} producto${list.length === 1 ? '' : 's'} encontrado${list.length === 1 ? '' : 's'}`;
    emptyState.hidden = list.length !== 0;

    grid.innerHTML = list.map(p => `
      <div class="product-card">
        <div class="product-card__img">
          ${p.badge ? `<span class="product-card__badge">${p.badge}</span>` : ''}
          ${StoreData.productThumb(p)}
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${categoryName(p.categoryId)}</span>
          <h3 class="product-card__title">${p.name}</h3>
          ${p.description ? `<p class="product-card__desc">${p.description}</p>` : ''}
          <div class="product-card__price">${StoreData.formatPrice(p.price)}<small>${p.price === null ? 'Según especificaciones del proyecto' : 'Precio unitario, IVA incluido'}</small></div>
        </div>
        <div class="product-card__footer">
          ${p.price === null
            ? `<a class="btn-add-cart" href="https://wa.me/56992050142?text=${encodeURIComponent('Hola, quiero cotizar: ' + p.name)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>`
            : `<button class="btn-add-cart" data-id="${p.id}">Agregar al carrito</button>`}
        </div>
      </div>
    `).join('');
  }

  render();
});
