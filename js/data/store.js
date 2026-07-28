/* =========================================
   INOX METAL INGENIERÍA - REPOSITORIOS DE DOMINIO
   Servicios de datos por entidad (productos, categorías, pedidos,
   contenido y contacto) construidos sobre Inox.data. Es la API que
   usan las páginas: métodos con nombre de negocio que devuelven
   Promesas. Al cambiar el origen de datos (local ↔ api) esta capa
   no cambia; solo cambia el adaptador de abajo.
   ========================================= */

window.Inox = window.Inox || {};

Inox.store = (() => {
  const D = Inox.data;
  const cfg = Inox.config;

  /* ---------- DATOS POR DEFECTO (solo modo local) ----------
     "items" de cada categoría son las líneas/subcategorías del menú de
     Productos; NO son productos del catálogo (esos se cargan después). */
  const DEFAULT_CATEGORIES = [
    { id: 'apicola', name: 'Maquinaria Apícola', icon: '🐝', desc: 'Extractores de miel y bateas desoperculadoras',
      items: ['Extractores de Miel', 'Bateas Desoperculadoras'] },
    { id: 'cerveza', name: 'Cervecería Artesanal', icon: '🍺', desc: 'Fermentadores y equipos para cerveza artesanal',
      items: ['Equipos de Cerveza Artesanal'] },
    { id: 'inoxidable', name: 'Acero Inoxidable', icon: '🔩', desc: 'Estanques y equipos en acero inoxidable',
      items: ['Estanques de Acero Inoxidable'] },
  ];
  const DEFAULT_PRODUCTS = [];

  /* ---------- SEMBRADO (solo modo local) ----------
     En modo 'api' la base de datos MySQL es la fuente de verdad y este
     bloque no hace nada. */
  if (D.isLocal) {
    const S = Inox.storage;
    // Las categorías siempre reflejan el código (no hay editor de categorías).
    S.set('inox_categories', DEFAULT_CATEGORIES);

    if (S.get('inox_orders', null) === null) S.set('inox_orders', []);
    if (S.get('inox_galeria', null) === null) S.set('inox_galeria', []);
    if (S.get('inox_soluciones', null) === null) S.set('inox_soluciones', []);
    if (S.get('inox_proyectos', null) === null) S.set('inox_proyectos', []);
    if (S.get('inox_customers', null) === null) S.set('inox_customers', []);
    if (S.get('inox_contact_messages', null) === null) S.set('inox_contact_messages', []);

    // Productos: se (re)siembran cuando cambia la versión de sembrado.
    if (localStorage.getItem('inox_seed_version') !== cfg.seedVersion) {
      S.set('inox_products', DEFAULT_PRODUCTS);
      localStorage.setItem('inox_seed_version', cfg.seedVersion);
    } else if (S.get('inox_products', null) === null) {
      S.set('inox_products', DEFAULT_PRODUCTS);
    }
  }

  /* ---------- PRODUCTOS ---------- */
  const products = {
    getAll: () => D.list('products'),
    getById: (id) => D.get('products', id),
    getByCategory: async (categoryId) =>
      (await D.list('products')).filter((p) => p.categoryId === categoryId),
    // Crea si no tiene id; actualiza si lo tiene.
    save: (product) => (product.id
      ? D.update('products', product.id, product)
      : D.create('products', product)),
    remove: (id) => D.remove('products', id),
  };

  /* ---------- CATEGORÍAS ---------- */
  const categories = {
    getAll: () => D.list('categories'),
    getById: async (id) => (await D.list('categories')).find((c) => c.id === id) || null,
  };

  /* ---------- PEDIDOS ---------- */
  const orders = {
    // Siempre del más reciente al más antiguo (consistente en local y api).
    getAll: async () =>
      (await D.list('orders')).sort((a, b) => new Date(b.date) - new Date(a.date)),
    add: (order) => D.create('orders', order),
    updateStatus: (id, status) => D.update('orders', id, { status }),
    remove: (id) => D.remove('orders', id),
  };

  /* ---------- CONTENIDO GESTIONADO DESDE EL PANEL ---------- */
  function contentRepo(resource) {
    return {
      getAll: () => D.list(resource),
      add: (item) => D.create(resource, item),
      remove: (id) => D.remove(resource, id),
    };
  }
  const content = {
    soluciones: contentRepo('soluciones'),
    proyectos: contentRepo('proyectos'),
    galeria: contentRepo('galeria'),
  };

  /* ---------- MENSAJES DE CONTACTO ---------- */
  const contact = {
    getAll: () => D.list('contact'),
    submit: (message) => D.create('contact', { ...message, date: new Date().toISOString() }),
  };

  return { products, categories, orders, content, contact, DEFAULT_CATEGORIES };
})();
