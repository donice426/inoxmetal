/* =========================================
   INOX METAL INGENIERÍA - AUTENTICACIÓN DEL PANEL
   El acceso al panel está limitado a una lista de CORREOS
   HABILITADOS (whitelist del dueño). El login pide correo +
   contraseña y solo entran los correos autorizados.

   ⚠️ ADVERTENCIA: esto es una simulación en el navegador
   (sessionStorage) para diseñar y probar el panel. NO es
   seguro para producción: quien revise el código fuente puede
   ver la lista y la contraseña. Cuando conectemos un backend
   real, esto se reemplaza por autenticación con servidor
   (contraseñas hasheadas en la base de datos y sesión/token).
   ========================================= */

const AdminAuth = (() => {
  const SESSION_KEY = 'inox_admin_session';

  // 👉 Correos habilitados para entrar al panel. Agrega aquí los del dueño.
  const AUTHORIZED_EMAILS = [
    'inoxmetalingenieria@gmail.com',
  ];

  // Contraseña de acceso (temporal, hasta tener backend).
  const PASSWORD = 'inox2026';

  function isAuthorizedEmail(email) {
    return AUTHORIZED_EMAILS.includes((email || '').trim().toLowerCase());
  }

  function login(email, pass) {
    const e = (email || '').trim().toLowerCase();
    if (isAuthorizedEmail(e) && pass === PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: e, loginAt: Date.now() }));
      return true;
    }
    return false;
  }

  function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) !== null;
  }

  function currentUser() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw).email : null;
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
    }
  }

  return { login, isLoggedIn, currentUser, logout, requireAuth, isAuthorizedEmail };
})();
