/* =========================================
   INOX METAL INGENIERÍA - UI COMPARTIDA DEL PANEL
   Verificación de sesión, menú lateral y cierre de sesión.
   Se incluye en todas las páginas del panel (excepto login.html).
   Espera "includes:loaded" porque el sidebar se inserta de forma
   asíncrona (ver js/ui/include.js).
   ========================================= */

Inox.adminAuth.requireAuth();

document.addEventListener('includes:loaded', () => {
  const userLabel = document.getElementById('adminUser');
  if (userLabel) userLabel.textContent = `Sesión: ${Inox.adminAuth.currentUser() || 'admin'}`;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => Inox.adminAuth.logout());

  const menuToggle = document.getElementById('adminMenuToggle');
  const sidebar = document.getElementById('adminSidebar');
  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => sidebar.classList.toggle('is-open'));
  }

  /* Resalta el enlace activo según la página actual */
  let currentFile = window.location.pathname.split('/').pop();
  if (currentFile === 'producto-form.html') currentFile = 'productos.html';
  document.querySelectorAll('.admin-nav a[data-page]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.page === currentFile);
  });
});

function showAdminToast(message) {
  let toast = document.getElementById('adminToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'adminToast';
    toast.className = 'admin-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}
