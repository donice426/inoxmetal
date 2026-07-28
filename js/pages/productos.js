/* =========================================
   INOX METAL INGENIERÍA - CATÁLOGO COMPLETO
   Filtro por categoría + búsqueda. Solo se incluye en productos.html.
   Lee los datos vía Inox.store (asíncrono).
   ========================================= */

document.addEventListener('includes:loaded', async () => {
  const grid = document.getElementById('productsGrid');
  const filtersEl = document.getElementById('categoryFilters');
  const countEl = document.getElementById('resultsCount');
  const emptyState = document.getElementById('emptyState');
  const searchInput = document.getElementById('searchInput');

  const [categories, products] = await Promise.all([
    Inox.store.categories.getAll(),
    Inox.store.products.getAll(),
  ]);

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('cat') || 'all';
  let searchTerm = '';

  /* ---------- CHIPS DE CATEGORÍA ---------- */
  categories.forEach((cat) => {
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
    [...filtersEl.children].forEach((chip) => chip.classList.toggle('is-active', chip === e.target));
    render();
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      render();
    });
  }

  function render() {
    let list = products;

    if (activeCategory !== 'all') {
      list = list.filter((p) => p.categoryId === activeCategory);
    }
    if (searchTerm) {
      list = list.filter((p) => p.name.toLowerCase().includes(searchTerm));
    }

    countEl.textContent = `${list.length} producto${list.length === 1 ? '' : 's'} encontrado${list.length === 1 ? '' : 's'}`;
    emptyState.hidden = list.length !== 0;

    grid.innerHTML = list
      .map((p) => Inox.components.productCardHTML(p, categories, { showDescription: true }))
      .join('');
  }

  render();
});
