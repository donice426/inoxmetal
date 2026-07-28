/* =========================================
   INOX METAL INGENIERÍA - PROYECTOS (PANEL)
   Publicar / eliminar los proyectos de la página "Proyectos".
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('proyectoForm');
  const list = document.getElementById('proyectosList');
  const empty = document.getElementById('proyectosEmpty');
  const esc = Inox.utils.esc;

  const photoInput = document.getElementById('photoInput');
  const photoPreview = document.getElementById('photoPreview');
  const photoPreviewImg = document.getElementById('photoPreviewImg');
  const photoRemove = document.getElementById('photoRemove');

  let projectImage = '';

  function updatePreview() {
    if (projectImage) {
      photoPreviewImg.src = projectImage;
      photoPreview.hidden = false;
    } else {
      photoPreview.hidden = true;
      photoPreviewImg.removeAttribute('src');
    }
  }

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showAdminToast('El archivo debe ser una imagen'); return; }
    try {
      projectImage = await Inox.utils.resizeImageFile(file, 1100, 0.82);
      updatePreview();
    } catch (err) {
      showAdminToast('No se pudo procesar la imagen');
    }
  });

  photoRemove.addEventListener('click', () => {
    projectImage = '';
    photoInput.value = '';
    updatePreview();
  });

  async function render() {
    const items = await Inox.store.content.proyectos.getAll();
    empty.hidden = items.length !== 0;
    list.innerHTML = items.map((p) => `
      <div class="admin-media-card" data-id="${p.id}">
        <div class="admin-media-card__img">${p.image ? `<img src="${p.image}" alt="${esc(p.title)}">` : '<span>📷</span>'}</div>
        <div class="admin-media-card__body">
          <strong>${esc(p.title)}</strong>
          <p>${esc(p.description)}</p>
        </div>
        <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete" data-id="${p.id}">🗑️ Eliminar</button>
      </div>
    `).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    try {
      await Inox.store.content.proyectos.add({
        title: data.get('title').trim(),
        description: (data.get('description') || '').trim(),
        image: projectImage,
      });
    } catch (err) {
      alert('No se pudo guardar: el almacenamiento del navegador está lleno. Usa imágenes más livianas o elimina proyectos.');
      return;
    }
    form.reset();
    projectImage = '';
    updatePreview();
    render();
    showAdminToast('Proyecto publicado');
  });

  list.addEventListener('click', async (e) => {
    if (!e.target.matches('.btn-delete')) return;
    if (!confirm('¿Eliminar este proyecto?')) return;
    await Inox.store.content.proyectos.remove(e.target.dataset.id);
    render();
    showAdminToast('Proyecto eliminado');
  });

  render();
});
