/* =========================================
   INOX METAL INGENIERÍA - GALERÍA (PANEL)
   Publicar / eliminar las imágenes de la página "Galería".
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('galeriaForm');
  const list = document.getElementById('galeriaList');
  const empty = document.getElementById('galeriaEmpty');
  const esc = Inox.utils.esc;

  const photoInput = document.getElementById('photoInput');
  const photoPreview = document.getElementById('photoPreview');
  const photoPreviewImg = document.getElementById('photoPreviewImg');
  const photoRemove = document.getElementById('photoRemove');

  let imageData = '';

  function updatePreview() {
    if (imageData) {
      photoPreviewImg.src = imageData;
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
      imageData = await Inox.utils.resizeImageFile(file, 1100, 0.82);
      updatePreview();
    } catch (err) {
      showAdminToast('No se pudo procesar la imagen');
    }
  });

  photoRemove.addEventListener('click', () => {
    imageData = '';
    photoInput.value = '';
    updatePreview();
  });

  async function render() {
    const items = await Inox.store.content.galeria.getAll();
    empty.hidden = items.length !== 0;
    list.innerHTML = items.map((g) => `
      <div class="admin-media-card" data-id="${g.id}">
        <div class="admin-media-card__img">${g.image ? `<img src="${g.image}" alt="${esc(g.caption)}">` : '<span>📷</span>'}</div>
        <div class="admin-media-card__body">
          <p>${esc(g.caption) || '<em>Sin descripción</em>'}</p>
        </div>
        <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete" data-id="${g.id}">🗑️ Eliminar</button>
      </div>
    `).join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!imageData) { showAdminToast('Primero sube una imagen'); return; }
    const data = new FormData(form);
    try {
      await Inox.store.content.galeria.add({
        image: imageData,
        caption: (data.get('caption') || '').trim(),
      });
    } catch (err) {
      alert('No se pudo guardar: el almacenamiento del navegador está lleno. Usa imágenes más livianas o elimina algunas.');
      return;
    }
    form.reset();
    imageData = '';
    updatePreview();
    render();
    showAdminToast('Imagen publicada');
  });

  list.addEventListener('click', async (e) => {
    if (!e.target.matches('.btn-delete')) return;
    if (!confirm('¿Eliminar esta imagen?')) return;
    await Inox.store.content.galeria.remove(e.target.dataset.id);
    render();
    showAdminToast('Imagen eliminada');
  });

  render();
});
