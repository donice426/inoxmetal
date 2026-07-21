/* =========================================
   INOX METAL INGENIERÍA - CAPA DE DATOS COMPARTIDA
   Simula una base de datos usando localStorage.
   Usada tanto por el sitio público (js/main.js) como
   por el panel de administración (admin/js/admin.js).
   ========================================= */

const StoreData = (() => {
  const KEYS = {
    categories: 'inox_categories',
    products: 'inox_products',
    orders: 'inox_orders',
    demoCleared: 'inox_demo_cleared',
  };

  const DEFAULT_CATEGORIES = [
    { id: 'calderas', name: 'Calderas para Tinajas', icon: '🔥', desc: 'Calderas a leña, a gas, serpentines y repuestos' },
    { id: 'apicola', name: 'Maquinaria Apícola', icon: '🐝', desc: 'Extractores, maduradores y desoperculadores' },
    { id: 'inoxidable', name: 'Acero Inoxidable', icon: '🔩', desc: 'Mesones, estanques, tuberías y planchas' },
    { id: 'fabricacion', name: 'Fabricación Especial', icon: '⚙️', desc: 'Proyectos a medida, mantención e instalación' },
  ];

  // El catálogo parte vacío: el administrador crea sus propios productos
  // (cada uno con su foto) desde el panel.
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
    if (localStorage.getItem(KEYS.categories) === null) {
      writeKey(KEYS.categories, DEFAULT_CATEGORIES);
    }
    if (localStorage.getItem(KEYS.products) === null) {
      writeKey(KEYS.products, DEFAULT_PRODUCTS);
    }
    if (localStorage.getItem(KEYS.orders) === null) {
      writeKey(KEYS.orders, []);
    }

    // Limpieza única de los productos de ejemplo (demo). Los navegadores que
    // probaron el sitio antes tienen guardados los 8 productos de muestra; esto
    // los borra UNA sola vez para que el catálogo parta vacío. No vuelve a
    // ejecutarse, así que los productos que cree el administrador se conservan.
    if (localStorage.getItem(KEYS.demoCleared) === null) {
      writeKey(KEYS.products, []);
      localStorage.setItem(KEYS.demoCleared, '1');
    }
  }

  ensureSeeded();

  return {
    getCategories: () => readKey(KEYS.categories, DEFAULT_CATEGORIES),
    saveCategories: (categories) => writeKey(KEYS.categories, categories),

    getProducts: () => readKey(KEYS.products, DEFAULT_PRODUCTS),
    saveProducts: (products) => writeKey(KEYS.products, products),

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
