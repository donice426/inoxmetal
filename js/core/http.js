/* =========================================
   INOX METAL INGENIERÍA - CLIENTE HTTP
   Envoltorio delgado sobre fetch() para hablar con el backend PHP.
   Solo se usa cuando Inox.config.dataSource === 'api'.

   Convención de respuesta del backend (ver api/core/Response.php):
     { "ok": true,  "data": ... }
     { "ok": false, "error": "mensaje" }
   Este cliente devuelve directamente el contenido de "data".
   ========================================= */

window.Inox = window.Inox || {};

Inox.http = (() => {
  async function request(url, { method = 'GET', body, params } = {}) {
    let fullUrl = url;
    if (params) {
      const qs = new URLSearchParams(params).toString();
      if (qs) fullUrl += (url.includes('?') ? '&' : '?') + qs;
    }

    const options = { method, headers: { Accept: 'application/json' } };
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }

    const response = await fetch(fullUrl, options);

    let payload = null;
    try {
      payload = await response.json();
    } catch (e) {
      /* respuesta sin cuerpo JSON */
    }

    if (!response.ok || (payload && payload.ok === false)) {
      const message = (payload && payload.error) || `Error de red (${response.status})`;
      throw new Error(message);
    }

    // Devuelve payload.data si viene envuelto; si no, el payload completo.
    return payload && Object.prototype.hasOwnProperty.call(payload, 'data') ? payload.data : payload;
  }

  return {
    get: (url, params) => request(url, { method: 'GET', params }),
    post: (url, body) => request(url, { method: 'POST', body }),
    put: (url, body) => request(url, { method: 'PUT', body }),
    del: (url) => request(url, { method: 'DELETE' }),
  };
})();
