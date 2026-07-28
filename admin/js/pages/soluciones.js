/* =========================================
   INOX METAL INGENIERÍA - SOLUCIONES (PANEL)
   Publicar / eliminar los servicios de la página
   "Soluciones de Ingeniería".
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('solucionForm');
  const list = document.getElementById('solucionesList');
  const empty = document.getElementById('solucionesEmpty');
  const esc = Inox.utils.esc;

  async function render() {
    const items = await Inox.store.content.soluciones.getAll();
    empty.hidden = items.length !== 0;
    list.innerHTML = items.map((s) => `
      <div class="admin-list-item" data-id="${s.id}">
        <div class="admin-list-item__main">
          <span class="admin-list-item__icon">${s.icon || '🛠️'}</span>
          <div class="admin-list-item__text">
            <strong>${esc(s.title)}</strong>
            <p>${esc(s.description)}</p>
          </div>
        </div>
        <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete" data-id="${s.id}">🗑️ Eliminar</button>
      </div>
    `).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    await Inox.store.content.soluciones.add({
      icon: (data.get('icon') || '').trim() || '🛠️',
      title: data.get('title').trim(),
      description: (data.get('description') || '').trim(),
    });
    form.reset();
    render();
    showAdminToast('Solución publicada');
  });

  list.addEventListener('click', async (e) => {
    if (!e.target.matches('.btn-delete')) return;
    if (!confirm('¿Eliminar esta solución?')) return;
    await Inox.store.content.soluciones.remove(e.target.dataset.id);
    render();
    showAdminToast('Solución eliminada');
  });

  render();
});
