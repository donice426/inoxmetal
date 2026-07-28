/* =========================================
   INOX METAL INGENIERÍA - CONFIGURACIÓN GLOBAL
   Punto único de configuración del frontend.

   👉 PARA CONECTAR LA BASE DE DATOS (Hostinger / MySQL):
      cambia  dataSource: 'local'  →  dataSource: 'api'
      y ajusta apiBase si el backend PHP vive en otra ruta.
      No hace falta tocar ninguna otra parte del frontend.
   ========================================= */

window.Inox = window.Inox || {};

Inox.config = {
  // Origen de datos del sitio:
  //   'local' → localStorage (prototipo actual, sin backend)
  //   'api'   → PHP + MySQL (carpeta /api en Hostinger)
  dataSource: 'local',

  // Ruta base de los endpoints PHP (relativa a la raíz del sitio).
  apiBase: 'api',

  // Número de WhatsApp para cotizaciones (sin símbolos, con código país).
  whatsapp: '56992050142',

  // Formato de moneda para los precios.
  currency: { locale: 'es-CL', code: 'CLP' },

  // Versión de sembrado de datos de ejemplo (solo modo 'local').
  // Súbela cuando cambies las categorías/productos por defecto.
  seedVersion: '2026-07-cat-v2',

  // Acceso al panel de administración.
  // ⚠️ Solo se usa en modo 'local'. En modo 'api' la validación la hace
  //    el servidor (contraseñas hasheadas en MySQL); ver api/endpoints/auth.php.
  admin: {
    authorizedEmails: ['inoxmetalingenieria@gmail.com'],
    password: 'inox2026',
  },
};
