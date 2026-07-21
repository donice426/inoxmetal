/* =========================================
   INOX METAL INGENIERÍA - FORMULARIO DE PRODUCTO (PANEL)
   Sirve tanto para crear como editar (según ?id= en la URL).
   La foto subida se redimensiona en el navegador y se guarda como
   imagen del producto (data URL). Es lo que se muestra en todo el sitio.
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const form = document.getElementById('productForm');
  const categorySelect = document.getElementById('categorySelect');
  const formTitle = document.getElementById('formTitle');

  const photoInput = document.getElementById('photoInput');
  const photoPreview = document.getElementById('photoPreview');
  const photoPreviewImg = document.getElementById('photoPreviewImg');
  const photoRemove = document.getElementById('photoRemove');

  const categories = StoreData.getCategories();

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const products = StoreData.getProducts();
  const editingProduct = editId ? products.find(p => p.id === editId) : null;

  /* ---------- CATEGORÍAS ---------- */
  categorySelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');

  /* ---------- IMAGEN DEL PRODUCTO ---------- */
  // Guarda la foto como data URL. Empieza con la del producto si estamos editando.
  let productImage = editingProduct?.image || '';

  function updatePreview() {
    if (productImage) {
      photoPreviewImg.src = productImage;
      photoPreview.hidden = false;
    } else {
      photoPreview.hidden = true;
      photoPreviewImg.removeAttribute('src');
    }
  }

  // Redimensiona la imagen a un máximo de lado para no llenar el almacenamiento.
  function fileToResizedDataURL(file, maxSize, quality) {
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

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAdminToast('El archivo debe ser una imagen');
      return;
    }
    try {
      productImage = await fileToResizedDataURL(file, 900, 0.82);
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
  form.addEventListener('submit', (e) => {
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

    const allProducts = StoreData.getProducts();

    if (editingProduct) {
      const index = allProducts.findIndex(p => p.id === editingProduct.id);
      allProducts[index] = { ...editingProduct, ...productData };
    } else {
      allProducts.push({ id: StoreData.generateId('p'), ...productData });
    }

    try {
      StoreData.saveProducts(allProducts);
    } catch (err) {
      alert('No se pudo guardar: el almacenamiento del navegador está lleno. Usa imágenes más livianas o elimina algunos productos.');
      return;
    }
    window.location.href = 'productos.html';
  });
});
