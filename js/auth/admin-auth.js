/* =========================================
   INOX METAL INGENIERÍA - AUTENTICACIÓN DEL PANEL
   Acceso al panel limitado a una lista de correos habilitados
   (Inox.config.admin). El login pide correo + contraseña.

   login() es asíncrono para que en modo 'api' se reemplace por una
   llamada a /api/auth.php (que valida contra MySQL con password_hash y
   devuelve un token) sin cambiar login.js. La comprobación de sesión
   (isLoggedIn/requireAuth) se mantiene síncrona: el token vive en el
   navegador (sessionStorage) tanto en local como en api.

   ⚠️ En modo local la contraseña está en el config del cliente: es una
      simulación. La seguridad real la da el backend (ver api/).
   ========================================= */

window.Inox = window.Inox || {};

Inox.adminAuth = (() => {
  const SESSION_KEY = 'inox_admin_session';
  const admin = Inox.config.admin;

  function isAuthorizedEmail(email) {
    return admin.authorizedEmails.includes((email || '').trim().toLowerCase());
  }

  async function login(email, pass) {
    const e = (email || '').trim().toLowerCase();
    if (isAuthorizedEmail(e) && pass === admin.password) {
      Inox.storage.setSession(SESSION_KEY, { email: e, loginAt: Date.now() });
      return true;
    }
    return false;
  }

  function isLoggedIn() {
    return Inox.storage.getSession(SESSION_KEY, null) !== null;
  }

  function currentUser() {
    const session = Inox.storage.getSession(SESSION_KEY, null);
    return session ? session.email : null;
  }

  function logout() {
    Inox.storage.removeSession(SESSION_KEY);
    window.location.href = 'login.html';
  }

  function requireAuth() {
    if (!isLoggedIn()) window.location.href = 'login.html';
  }

  return { login, isLoggedIn, currentUser, logout, requireAuth, isAuthorizedEmail };
})();
