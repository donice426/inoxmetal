/* =========================================
   INOX METAL INGENIERÍA - CUENTAS DE CLIENTE
   Registro e inicio de sesión de clientes del sitio público
   (distinto del acceso al panel de administración).

   Todos los métodos son asíncronos: hoy resuelven contra localStorage
   (modo local); mañana, en modo 'api', se reemplaza el cuerpo por
   llamadas a /api/customers.php y /api/auth.php (contraseñas hasheadas
   con password_hash en MySQL) SIN cambiar quién los consume (cuenta.js,
   site-ui.js).

   ⚠️ En modo local las contraseñas quedan en texto plano y solo viven en
      este navegador: es una simulación para diseñar el flujo.
   ========================================= */

window.Inox = window.Inox || {};

Inox.customerAuth = (() => {
  const SESSION_KEY = 'inox_customer_session';
  const CUSTOMERS_KEY = 'inox_customers';

  function readCustomers() {
    return Inox.storage.get(CUSTOMERS_KEY, []);
  }
  function writeCustomers(list) {
    Inox.storage.set(CUSTOMERS_KEY, list);
  }
  function normalizeEmail(email) {
    return (email || '').trim().toLowerCase();
  }
  function findByEmail(email) {
    const e = normalizeEmail(email);
    return readCustomers().find((c) => c.email === e) || null;
  }
  function setSession(customerId) {
    localStorage.setItem(SESSION_KEY, customerId);
  }
  function stripPassword(customer) {
    if (!customer) return null;
    const { password, ...safe } = customer;
    return safe;
  }

  async function register({ name, email, phone, password }) {
    const e = normalizeEmail(email);
    if (!name || !e || !password) {
      return { ok: false, error: 'Completa todos los campos.' };
    }
    if (findByEmail(e)) {
      return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
    }
    const customer = {
      id: Inox.utils.generateId('cust'),
      name: name.trim(),
      email: e,
      phone: (phone || '').trim(),
      password, // ⚠️ texto plano — solo prototipo local; en api se hashea
      createdAt: new Date().toISOString(),
    };
    const list = readCustomers();
    list.push(customer);
    writeCustomers(list);
    setSession(customer.id);
    return { ok: true, customer: stripPassword(customer) };
  }

  async function login(email, password) {
    const customer = findByEmail(email);
    if (!customer || customer.password !== password) {
      return { ok: false, error: 'Correo o contraseña incorrectos.' };
    }
    setSession(customer.id);
    return { ok: true, customer: stripPassword(customer) };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function isLoggedIn() {
    return !!localStorage.getItem(SESSION_KEY);
  }

  async function current() {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    return stripPassword(readCustomers().find((c) => c.id === id) || null);
  }

  return { register, login, logout, isLoggedIn, current };
})();
