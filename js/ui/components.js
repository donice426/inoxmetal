/* =========================================
   INOX METAL INGENIERÍA - COMPONENTES DE UI REUTILIZABLES
   HTML compartido entre páginas para evitar duplicación.
   Por ahora: la tarjeta de producto (usada en la home y en el
   catálogo). Recibe el producto y la lista de categorías ya cargada.
   ========================================= */

window.Inox = window.Inox || {};

Inox.components = (() => {
  const { esc, formatPrice, productThumb, whatsapp } = Inox.utils;

  function categoryName(categories, id) {
    return (categories.find((c) => c.id === id) || {}).name || '';
  }

  // Tarjeta de producto. opts.showDescription controla si se muestra la
  // descripción (catálogo sí, home no), replicando el diseño existente.
  function productCardHTML(product, categories, opts = {}) {
    const p = product;
    const priceSub = p.price === null ? 'Según especificaciones del proyecto' : 'Precio unitario, IVA incluido';
    const footer = p.price === null
      ? `<a class="btn-add-cart" href="https://wa.me/${whatsapp}?text=${encodeURIComponent('Hola, quiero cotizar: ' + p.name)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>`
      : `<button class="btn-add-cart" data-id="${esc(p.id)}">Agregar al carrito</button>`;

    return `
      <div class="product-card">
        <div class="product-card__img">
          ${p.badge ? `<span class="product-card__badge">${esc(p.badge)}</span>` : ''}
          ${productThumb(p)}
        </div>
        <div class="product-card__body">
          <span class="product-card__category">${esc(categoryName(categories, p.categoryId))}</span>
          <h3 class="product-card__title">${esc(p.name)}</h3>
          ${opts.showDescription && p.description ? `<p class="product-card__desc">${esc(p.description)}</p>` : ''}
          <div class="product-card__price">${formatPrice(p.price)}<small>${priceSub}</small></div>
        </div>
        <div class="product-card__footer">${footer}</div>
      </div>`;
  }

  return { productCardHTML, categoryName };
})();
