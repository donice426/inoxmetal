/* =========================================
   INOX METAL INGENIERÍA - CARGADOR DE SECCIONES
   Busca cada <div data-include="partials/archivo.html"></div>
   y lo reemplaza por el contenido de ese archivo. Así cada
   sección de la página (header, hero, footer, etc.) vive en
   su propio HTML dentro de la carpeta partials/.
   Al terminar, dispara el evento "includes:loaded" en
   document — los demás scripts (site-ui.js, home.js, etc.)
   esperan ese evento en vez de "DOMContentLoaded" para
   asegurarse de que las secciones ya estén insertadas.
   ========================================= */

(function () {
  const placeholders = [...document.querySelectorAll('[data-include]')];

  const tasks = placeholders.map((el) => {
    const path = el.getAttribute('data-include');
    return fetch(path)
      .then((response) => {
        if (!response.ok) throw new Error(`No se pudo cargar ${path} (${response.status})`);
        return response.text();
      })
      .then((html) => {
        el.outerHTML = html;
      })
      .catch((error) => {
        console.error(error);
        el.outerHTML = `<!-- Error cargando ${path} -->`;
      });
  });

  Promise.all(tasks).then(() => {
    document.dispatchEvent(new Event('includes:loaded'));
  });
})();
