/* =========================================
   INOX METAL INGENIERÍA - GESTIÓN DE PRODUCTOS (PANEL)
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const tableBody = document.getElementById('productsTable');
  const emptyState = document.getElementById('productsEmpty');
  const categories = StoreData.getCategories();

  function categoryName(id) {
    return categories.find(c => c.id === id)?.name || '—';
  }

  function render() {
    const products = StoreData.getProducts();
    emptyState.hidden = products.length !== 0;

    tableBody.innerHTML = products.map(p => `
      <tr data-id="${p.id}">
        <td>
          <div class="admin-table__product">
            <span class="admin-table__icon">${StoreData.productThumb(p)}</span>
            <span>${p.name}</span>
          </div>
        </td>
        <td>${categoryName(p.categoryId)}</td>
        <td>${StoreData.formatPrice(p.price)}</td>
        <td>${p.badge ? `<span class="admin-badge admin-badge--completado">${p.badge}</span>` : '—'}</td>
        <td>
          <div class="admin-table__actions">
            <a class="admin-btn admin-btn--outline admin-btn--sm" href="producto-form.html?id=${p.id}">✏️ Editar</a>
            <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete" data-id="${p.id}">🗑️ Eliminar</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  tableBody.addEventListener('click', (e) => {
    if (!e.target.matches('.btn-delete')) return;
    const id = e.target.dataset.id;
    const products = StoreData.getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;

    if (confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) {
      StoreData.saveProducts(products.filter(p => p.id !== id));
      render();
      showAdminToast('Producto eliminado');
    }
  });

  render();
});
