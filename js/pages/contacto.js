/* =========================================
   INOX METAL INGENIERÍA - FORMULARIO DE CONTACTO
   Solo se incluye en contacto.html.
   Envía el mensaje a través de Inox.store.contact (asíncrono): hoy lo
   guarda en localStorage; en modo 'api' irá a /api/contacto.php, que
   podrá guardarlo en MySQL y/o enviar un correo.
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await Inox.store.contact.submit(data);
      form.reset();
      note.hidden = false;
    } catch (err) {
      alert('No se pudo enviar el mensaje. Inténtalo nuevamente.');
    }
  });
});
