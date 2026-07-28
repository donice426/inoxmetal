/* =========================================
   INOX METAL INGENIERÍA - PÁGINA "MI CUENTA"
   Solo se incluye en cuenta.html. Muestra el formulario de inicio de
   sesión / registro, o el perfil si ya hay sesión.
   Usa Inox.customerAuth (asíncrono).
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const authBox = document.getElementById('cuentaAuth');
  const perfilBox = document.getElementById('cuentaPerfil');
  if (!authBox || !perfilBox) return;

  const pageTitle = document.getElementById('cuentaPageTitle');
  const pageSubtitle = document.getElementById('cuentaPageSubtitle');

  async function render() {
    const customer = await Inox.customerAuth.current();

    if (customer) {
      authBox.hidden = true;
      perfilBox.hidden = false;
      pageTitle.textContent = `Hola, ${customer.name.split(' ')[0]}`;
      pageSubtitle.textContent = 'Este es el resumen de tu cuenta';

      document.getElementById('perfilAvatar').textContent = customer.name.charAt(0).toUpperCase();
      document.getElementById('perfilNombre').textContent = customer.name;
      document.getElementById('perfilEmail').textContent = customer.email;
      document.getElementById('perfilTelefono').textContent = customer.phone || '—';
      document.getElementById('perfilDesde').textContent = new Date(customer.createdAt).toLocaleDateString('es-CL', { year: 'numeric', month: 'long' });
    } else {
      authBox.hidden = false;
      perfilBox.hidden = true;
      pageTitle.textContent = 'Mi cuenta';
      pageSubtitle.textContent = 'Inicia sesión o crea una cuenta para agilizar tus compras y cotizaciones';
    }
  }

  /* ---------- TABS (Iniciar sesión / Crear cuenta) ---------- */
  const tabs = authBox.querySelectorAll('.auth__tab');
  const panelLogin = document.getElementById('panelLogin');
  const panelRegister = document.getElementById('panelRegister');

  function showPanel(which) {
    tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.tab === which));
    panelLogin.hidden = which !== 'login';
    panelRegister.hidden = which !== 'register';
    document.getElementById('loginError').hidden = true;
    document.getElementById('registerError').hidden = true;
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => showPanel(tab.dataset.tab)));
  // Enlaces "¿No tienes cuenta? / ¿Ya tienes cuenta?" que cambian de panel
  authBox.querySelectorAll('[data-goto]').forEach((link) => {
    link.addEventListener('click', () => showPanel(link.dataset.goto));
  });

  // Si llega ?tab=registro (por ejemplo desde un enlace), abre esa pestaña.
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'registro') showPanel('register');

  /* ---------- LOGIN ---------- */
  const loginForm = document.getElementById('loginCustomerForm');
  const loginError = document.getElementById('loginError');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(loginForm);
    const result = await Inox.customerAuth.login(data.get('email'), data.get('password'));

    if (result.ok) {
      loginError.hidden = true;
      loginForm.reset();
      render();
    } else {
      loginError.textContent = result.error;
      loginError.hidden = false;
    }
  });

  /* ---------- REGISTRO ---------- */
  const registerForm = document.getElementById('registerCustomerForm');
  const registerError = document.getElementById('registerError');

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(registerForm);
    const result = await Inox.customerAuth.register({
      name: data.get('name'),
      email: data.get('email'),
      phone: data.get('phone'),
      password: data.get('password'),
    });

    if (result.ok) {
      registerError.hidden = true;
      registerForm.reset();
      render();
    } else {
      registerError.textContent = result.error;
      registerError.hidden = false;
    }
  });

  /* ---------- CERRAR SESIÓN ---------- */
  document.getElementById('logoutCustomerBtn').addEventListener('click', () => {
    Inox.customerAuth.logout();
    render();
  });

  render();
});
