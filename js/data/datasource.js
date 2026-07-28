/* =========================================
   INOX METAL INGENIERÍA - ORIGEN DE DATOS (ADAPTADORES)
   Capa de acceso a datos de bajo nivel, con una interfaz CRUD única
   (list / get / create / update / remove / replaceAll) y DOS
   implementaciones intercambiables:

     • local → localStorage  (prototipo actual, sin backend)
     • api   → PHP + MySQL    (fetch a /api/<recurso>.php)

   El adaptador activo se elige en Inox.config.dataSource. TODAS las
   operaciones devuelven Promesas, de modo que los servicios y las
   páginas se escriben una sola vez para el mundo asíncrono: al pasar
   de 'local' a 'api' no cambia ni una línea de los consumidores.
   ========================================= */

window.Inox = window.Inox || {};

Inox.data = (() => {
  const cfg = Inox.config;

  // Registro de recursos: clave lógica → dónde vive en cada adaptador.
  //   key      = clave en localStorage (modo local)
  //   endpoint = archivo PHP en /api      (modo api)
  //   idField  = campo identificador
  const RESOURCES = {
    categories: { key: 'inox_categories', endpoint: 'categories', idField: 'id' },
    products:   { key: 'inox_products',   endpoint: 'products',   idField: 'id' },
    orders:     { key: 'inox_orders',     endpoint: 'orders',     idField: 'id' },
    soluciones: { key: 'inox_soluciones', endpoint: 'soluciones', idField: 'id' },
    proyectos:  { key: 'inox_proyectos',  endpoint: 'proyectos',  idField: 'id' },
    galeria:    { key: 'inox_galeria',    endpoint: 'galeria',    idField: 'id' },
    customers:  { key: 'inox_customers',  endpoint: 'customers',  idField: 'id' },
    contact:    { key: 'inox_contact_messages', endpoint: 'contacto', idField: 'id' },
  };

  function meta(resource) {
    const m = RESOURCES[resource];
    if (!m) throw new Error(`Recurso desconocido: ${resource}`);
    return m;
  }

  /* ================= ADAPTADOR LOCAL (localStorage) ================= */
  const local = {
    list(resource) {
      return Promise.resolve(Inox.storage.get(meta(resource).key, []));
    },
    get(resource, id) {
      const { key, idField } = meta(resource);
      const item = Inox.storage.get(key, []).find((x) => x[idField] === id) || null;
      return Promise.resolve(item);
    },
    create(resource, data) {
      const { key, idField } = meta(resource);
      const list = Inox.storage.get(key, []);
      const item = { ...data };
      if (!item[idField]) item[idField] = Inox.utils.generateId(resource.slice(0, 4));
      list.push(item);
      Inox.storage.set(key, list);
      return Promise.resolve(item);
    },
    update(resource, id, data) {
      const { key, idField } = meta(resource);
      const list = Inox.storage.get(key, []);
      const index = list.findIndex((x) => x[idField] === id);
      if (index < 0) return Promise.reject(new Error('Registro no encontrado'));
      list[index] = { ...list[index], ...data, [idField]: id };
      Inox.storage.set(key, list);
      return Promise.resolve(list[index]);
    },
    remove(resource, id) {
      const { key, idField } = meta(resource);
      const list = Inox.storage.get(key, []).filter((x) => x[idField] !== id);
      Inox.storage.set(key, list);
      return Promise.resolve();
    },
    replaceAll(resource, items) {
      Inox.storage.set(meta(resource).key, items);
      return Promise.resolve(items);
    },
  };

  /* ================= ADAPTADOR API (PHP + MySQL) ================= */
  function url(resource, id) {
    const base = `${cfg.apiBase}/${meta(resource).endpoint}.php`;
    return id != null ? `${base}?id=${encodeURIComponent(id)}` : base;
  }

  const api = {
    list: (resource, params) => Inox.http.get(url(resource), params),
    get: (resource, id) => Inox.http.get(url(resource), { id }),
    create: (resource, data) => Inox.http.post(url(resource), data),
    update: (resource, id, data) => Inox.http.put(url(resource, id), data),
    remove: (resource, id) => Inox.http.del(url(resource, id)),
    replaceAll: (resource, items) => Inox.http.post(`${url(resource)}?bulk=1`, items),
  };

  const adapter = cfg.dataSource === 'api' ? api : local;

  return {
    isLocal: cfg.dataSource !== 'api',
    RESOURCES,
    list: adapter.list,
    get: adapter.get,
    create: adapter.create,
    update: adapter.update,
    remove: adapter.remove,
    replaceAll: adapter.replaceAll,
  };
})();
