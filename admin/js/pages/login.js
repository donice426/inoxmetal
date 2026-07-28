/* =========================================
   INOX METAL INGENIERÍA - LOGIN DEL PANEL
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
  if (Inox.adminAuth.isLoggedIn()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('loginForm');
  const errorEl = document.getElementById('loginError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const email = (data.get('email') || '').trim();
    const pass = data.get('pass');

    if (await Inox.adminAuth.login(email, pass)) {
      window.location.href = 'dashboard.html';
    } else if (!Inox.adminAuth.isAuthorizedEmail(email)) {
      errorEl.textContent = 'Este correo no está autorizado para acceder al panel.';
      errorEl.hidden = false;
    } else {
      errorEl.textContent = 'Correo o contraseña incorrectos.';
      errorEl.hidden = false;
    }
  });
});
