/* =========================================
   INOX METAL INGENIERÍA - FORMULARIO DE CONTACTO
   Solo se incluye en contacto.html.
   Por ahora guarda el mensaje en localStorage (no hay
   backend todavía); más adelante se conecta a un servidor
   real o a un servicio de envío de correo.
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    const messages = JSON.parse(localStorage.getItem('inox_contact_messages')) || [];
    messages.unshift({ ...data, date: new Date().toISOString() });
    localStorage.setItem('inox_contact_messages', JSON.stringify(messages));

    form.reset();
    note.hidden = false;
  });
});
