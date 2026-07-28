/* =========================================
   INOX METAL INGENIERÍA - FORMULARIO DE PRODUCTO (PANEL)
   Sirve tanto para crear como editar (según ?id= en la URL).
   La foto subida se redimensiona en el navegador (Inox.utils.resizeImageFile)
   y se guarda como imagen del producto (data URL).
   ========================================= */

document.addEventListener('includes:loaded', async () => {
  const form = document.getElementById('productForm');
  const categorySelect = document.getElementById('categorySelect');
  const formTitle = document.getElementById('formTitle');

  const photoInput = document.getElementById('photoInput');
  const photoPreview = document.getElementById('photoPreview');
  const photoPreviewImg = document.getElementById('photoPreviewImg');
  const photoRemove = document.getElementById('photoRemove');

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');

  const [categories, editingProduct] = await Promise.all([
    Inox.store.categories.getAll(),
    editId ? Inox.store.products.getById(editId) : Promise.resolve(null),
  ]);

  /* ---------- CATEGORÍAS ---------- */
  categorySelect.innerHTML = categories.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');

  /* ---------- IMAGEN DEL PRODUCTO ---------- */
  let productImage = (editingProduct && editingProduct.image) || '';

  function updatePreview() {
    if (productImage) {
      photoPreviewImg.src = productImage;
      photoPreview.hidden = false;
    } else {
      photoPreview.hidden = true;
      photoPreviewImg.removeAttribute('src');
    }
  }

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAdminToast('El archivo debe ser una imagen');
      return;
    }
    try {
      productImage = await Inox.utils.resizeImageFile(file, 900, 0.82);
      updatePreview();
    } catch (err) {
      showAdminToast('No se pudo procesar la imagen');
    }
  });

  photoRemove.addEventListener('click', () => {
    productImage = '';
    photoInput.value = '';
    updatePreview();
  });

  /* ---------- MODO EDICIÓN: precargar datos ---------- */
  if (editingProduct) {
    formTitle.textContent = 'Editar producto';
    form.name.value = editingProduct.name;
    form.categoryId.value = editingProduct.categoryId;
    form.price.value = editingProduct.price === null ? '' : editingProduct.price;
    form.badge.value = editingProduct.badge || '';
    form.description.value = editingProduct.description || '';
  }

  updatePreview();

  /* ---------- GUARDAR ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const priceValue = data.get('price');

    const productData = {
      name: data.get('name').trim(),
      categoryId: data.get('categoryId'),
      price: priceValue === '' ? null : Number(priceValue),
      image: productImage,
      badge: data.get('badge'),
      description: data.get('description').trim(),
    };

    try {
      if (editingProduct) {
        await Inox.store.products.save({ ...editingProduct, ...productData });
      } else {
        await Inox.store.products.save(productData);
      }
    } catch (err) {
      alert('No se pudo guardar: el almacenamiento del navegador está lleno. Usa imágenes más livianas o elimina algunos productos.');
      return;
    }
    window.location.href = 'productos.html';
  });
});
