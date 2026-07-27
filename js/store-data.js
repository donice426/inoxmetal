/* =========================================
   INOX METAL INGENIERÍA - CAPA DE DATOS COMPARTIDA
   Simula una base de datos usando localStorage.
   Es la ÚNICA fuente de verdad: de aquí se arman el menú de
   productos, el footer, el catálogo y las secciones destacadas.

   👉 Para agregar/ordenar productos: edita DEFAULT_CATEGORIES y
      DEFAULT_PRODUCTS, y sube el número de SEED_VERSION para que
      los cambios se apliquen en todos los navegadores.
   ========================================= */

const StoreData = (() => {
  const KEYS = {
    categories: 'inox_categories',
    products: 'inox_products',
    orders: 'inox_orders',
    seedVersion: 'inox_seed_version',
  };

  // Sube este número cada vez que cambies las categorías o los productos.
  const SEED_VERSION = '2026-07-cat-v2';

  // ---------- CATEGORÍAS ----------
  const DEFAULT_CATEGORIES = [
    { id: 'apicola', name: 'Maquinaria Apícola', icon: '🐝', desc: 'Extractores de miel y bateas desoperculadoras' },
    { id: 'cerveza', name: 'Cervecería Artesanal', icon: '🍺', desc: 'Fermentadores y equipos para cerveza artesanal' },
    { id: 'inoxidable', name: 'Acero Inoxidable', icon: '🔩', desc: 'Estanques y equipos en acero inoxidable' },
  ];

  // ---------- PRODUCTOS ----------
  // El catálogo parte VACÍO. Los productos se cargarán más adelante, cuando
  // exista la base de datos / el panel de administración conectado.
  const DEFAULT_PRODUCTS = [];

  function readKey(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeKey(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function ensureSeeded() {
    // Las categorías siempre reflejan el código (no hay editor de categorías).
    writeKey(KEYS.categories, DEFAULT_CATEGORIES);

    if (localStorage.getItem(KEYS.orders) === null) {
      writeKey(KEYS.orders, []);
    }

    // Productos: se (re)siembran cuando cambia SEED_VERSION. Así, mientras
    // armamos el catálogo, los cambios aparecen en todos los navegadores.
    if (localStorage.getItem(KEYS.seedVersion) !== SEED_VERSION) {
      writeKey(KEYS.products, DEFAULT_PRODUCTS);
      localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
    } else if (localStorage.getItem(KEYS.products) === null) {
      writeKey(KEYS.products, DEFAULT_PRODUCTS);
    }
  }

  ensureSeeded();

  return {
    getCategories: () => readKey(KEYS.categories, DEFAULT_CATEGORIES),
    saveCategories: (categories) => writeKey(KEYS.categories, categories),

    getProducts: () => readKey(KEYS.products, DEFAULT_PRODUCTS),
    saveProducts: (products) => writeKey(KEYS.products, products),
    productsByCategory: (catId) => readKey(KEYS.products, DEFAULT_PRODUCTS).filter(p => p.categoryId === catId),

    getOrders: () => readKey(KEYS.orders, []),
    saveOrders: (orders) => writeKey(KEYS.orders, orders),
    addOrder: (order) => {
      const orders = readKey(KEYS.orders, []);
      orders.unshift(order);
      writeKey(KEYS.orders, orders);
    },

    resetToDefaults: () => {
      writeKey(KEYS.categories, DEFAULT_CATEGORIES);
      writeKey(KEYS.products, DEFAULT_PRODUCTS);
      writeKey(KEYS.orders, []);
    },

    formatPrice: (value) =>
      value === null || value === undefined
        ? 'Precio a cotizar'
        : new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value),

    generateId: (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,

    // Devuelve el HTML de la imagen del producto: la foto publicada si existe,
    // o un marcador temporal mientras el producto no tenga imagen.
    productThumb: (product) => {
      if (product && product.image) {
        const safeName = (product.name || 'Producto').replace(/"/g, '&quot;');
        return `<img class="pm-img" src="${product.image}" alt="${safeName}" loading="lazy">`;
      }
      return '<span class="pm-fallback">📷</span>';
    },
  };
})();
