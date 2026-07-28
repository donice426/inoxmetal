/* =========================================
   INOX METAL INGENIERÍA - ALMACENAMIENTO LOCAL
   Envoltorio seguro sobre localStorage / sessionStorage
   (lectura/escritura JSON con manejo de errores).
   Usado por el adaptador 'local' de la capa de datos y por la
   autenticación. En modo 'api' casi no se usa (la data vive en MySQL),
   salvo el token de sesión y el carrito, que son propios del navegador.
   ========================================= */

window.Inox = window.Inox || {};

Inox.storage = (() => {
  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  // ---- Sesión (se borra al cerrar el navegador) ----
  function getSession(key, fallback = null) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setSession(key, value) {
    sessionStorage.setItem(key, JSON.stringify(value));
  }

  function removeSession(key) {
    sessionStorage.removeItem(key);
  }

  return { get, set, remove, getSession, setSession, removeSession };
})();
