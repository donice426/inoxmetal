/* =========================================
   INOX METAL INGENIERÍA - UTILIDADES
   Funciones puras compartidas por todo el sitio (público y panel):
   formato de precio, generación de ids, escape de HTML, miniatura de
   producto y redimensionado de imágenes. Sin dependencias de datos.
   ========================================= */

window.Inox = window.Inox || {};

Inox.utils = (() => {
  const cfg = Inox.config;

  // Precio en CLP; null/undefined => "Precio a cotizar".
  function formatPrice(value) {
    if (value === null || value === undefined) return 'Precio a cotizar';
    return new Intl.NumberFormat(cfg.currency.locale, {
      style: 'currency',
      currency: cfg.currency.code,
      maximumFractionDigits: 0,
    }).format(value);
  }

  // Id temporal para modo local. En modo 'api' el id lo asigna MySQL.
  function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }

  // Escapa texto para insertarlo con seguridad en HTML.
  function esc(value) {
    return String(value ?? '').replace(/[&<>"]/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]
    ));
  }

  // HTML de la imagen de un producto: foto publicada o marcador temporal.
  function productThumb(product) {
    if (product && product.image) {
      return `<img class="pm-img" src="${product.image}" alt="${esc(product.name || 'Producto')}" loading="lazy">`;
    }
    return '<span class="pm-fallback">📷</span>';
  }

  // Lee un archivo de imagen y devuelve un data URL JPEG redimensionado,
  // para no llenar el almacenamiento del navegador (modo local) y aligerar
  // las subidas (modo api). Devuelve una Promesa con el data URL.
  function resizeImageFile(file, maxSize = 1000, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > maxSize) {
            height = Math.round(height * maxSize / width);
            width = maxSize;
          } else if (height > maxSize) {
            width = Math.round(width * maxSize / height);
            height = maxSize;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  return { formatPrice, generateId, esc, productThumb, resizeImageFile, whatsapp: cfg.whatsapp };
})();
