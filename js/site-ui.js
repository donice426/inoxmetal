/* =========================================
   INOX METAL INGENIERÍA - UI COMPARTIDA
   Menú, header, carrito y reveal-on-scroll.
   Se incluye en TODAS las páginas públicas del sitio.
   Requiere que js/store-data.js y js/include.js se carguen antes.
   Espera el evento "includes:loaded" (ver js/include.js) porque
   el header, el carrito, etc. se insertan de forma asíncrona.
   ========================================= */

document.addEventListener('includes:loaded', () => {

  const formatPrice = StoreData.formatPrice;

  /* ---------- MENÚ DE PRODUCTOS Y FOOTER (dinámicos desde los datos) ---------- */
  (function buildProductMenus() {
    const categories = StoreData.getCategories();
    const products = StoreData.getProducts();

    // Submenú del header: una columna por categoría, con sus productos
    const submenu = document.getElementById('mainSubmenu');
    if (submenu) {
      submenu.innerHTML = categories.map(cat => {
        const items = products.filter(p => p.categoryId === cat.id);
        const links = items.length
          ? items.map(p => `<a href="productos.html?cat=${cat.id}">${p.name}</a>`).join('')
          : `<a href="productos.html?cat=${cat.id}">Ver productos</a>`;
        return `
          <div class="submenu__col">
            <h4><span>${cat.icon}</span> ${cat.name}</h4>
            ${links}
          </div>`;
      }).join('');
      // Ajusta el número de columnas según cuántas categorías haya
      submenu.style.setProperty('--submenu-cols', categories.length);
    }

    // Categorías del footer
    const footerCats = document.getElementById('footerCategories');
    if (footerCats) {
      footerCats.innerHTML = categories
        .map(cat => `<a href="productos.html?cat=${cat.id}">${cat.name}</a>`)
        .join('');
    }
  })();

  /* ---------- MENÚ MÓVIL ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('is-active');
      mainNav.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('.has-submenu > a').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 860) {
        e.preventDefault();
        link.parentElement.classList.toggle('is-open');
      }
    });
  });

  /* ---------- CARRITO DE COMPRAS ---------- */
  const CART_KEY = 'inoxmetal_cart';
  let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];

  const cartCountEl = document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartItemsEl = document.getElementById('cartItems');
  const cartSidebarTotalEl = document.getElementById('cartSidebarTotal');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartOverlay = document.getElementById('cartOverlay');

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price || 0) * item.qty, 0);
  }

  function getCartCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function renderCart() {
    if (!cartItemsEl) return;
    const count = getCartCount();
    const total = getCartTotal();

    if (cartCountEl) cartCountEl.textContent = count;
    if (cartTotalEl) cartTotalEl.textContent = formatPrice(total);
    if (cartSidebarTotalEl) cartSidebarTotalEl.textContent = formatPrice(total);

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<div class="cart-empty"><img src="img/mascota/mascota-idea.png" alt="" class="cart-empty__mascota"><p>Tu carrito está vacío.</p></div>';
      return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__img">${StoreData.productThumb(item)}</div>
        <div class="cart-item__info">
          <div class="cart-item__title">${item.name}</div>
          <div class="cart-item__price">${formatPrice(item.price)}</div>
          <div class="cart-item__qty">
            <button class="qty-decrease" data-id="${item.id}">-</button>
            <span>${item.qty}</span>
            <button class="qty-increase" data-id="${item.id}">+</button>
          </div>
          <div class="cart-item__remove" data-id="${item.id}">Eliminar</div>
        </div>
      </div>
    `).join('');
  }

  function bumpCartCount() {
    if (!cartCountEl) return;
    cartCountEl.classList.remove('is-bumped');
    void cartCountEl.offsetWidth;
    cartCountEl.classList.add('is-bumped');
  }

  function addToCart(id, button) {
    const product = StoreData.getProducts().find(p => p.id === id);
    if (!product || product.price === null) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
    }
    saveCart();
    renderCart();
    bumpCartCount();

    if (button) {
      const originalText = button.textContent;
      button.textContent = '✓ Agregado';
      button.classList.add('is-added');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('is-added');
      }, 1200);
    }

    openCart();
  }

  function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
  }

  function openCart() {
    if (cartSidebar) cartSidebar.classList.add('is-open');
    if (cartOverlay) cartOverlay.classList.add('is-active');
  }

  function closeCart() {
    if (cartSidebar) cartSidebar.classList.remove('is-open');
    if (cartOverlay) cartOverlay.classList.remove('is-active');
  }

  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-add-cart[data-id]')) {
      addToCart(e.target.dataset.id, e.target);
    }
  });

  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
      const id = e.target.dataset.id;
      if (!id) return;
      if (e.target.classList.contains('qty-increase')) updateQty(id, 1);
      if (e.target.classList.contains('qty-decrease')) updateQty(id, -1);
      if (e.target.classList.contains('cart-item__remove')) removeFromCart(id);
    });
  }

  const cartToggle = document.getElementById('cartToggle');
  const cartClose = document.getElementById('cartClose');
  if (cartToggle) cartToggle.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  const cartCheckout = document.getElementById('cartCheckout');
  if (cartCheckout) {
    cartCheckout.addEventListener('click', (e) => {
      e.preventDefault();
      if (cart.length === 0) return;

      const total = getCartTotal();
      StoreData.addOrder({
        id: StoreData.generateId('order'),
        date: new Date().toISOString(),
        items: cart.map(item => ({ id: item.id, name: item.name, qty: item.qty, price: item.price })),
        total,
        status: 'Pendiente',
      });

      const lines = cart.map(item => `- ${item.name} x${item.qty} (${formatPrice(item.price * item.qty)})`);
      const message = `Hola, quiero cotizar/comprar los siguientes productos:%0A${encodeURIComponent(lines.join('\n'))}%0A%0ATotal: ${formatPrice(total)}`;
      window.open(`https://wa.me/56992050142?text=${message}`, '_blank');

      cart = [];
      saveCart();
      renderCart();
      closeCart();
    });
  }

  renderCart();

  /* ---------- CARRUSEL DE FICHAS / FLYERS (página Nosotros) ---------- */
  const flyerTrack = document.getElementById('flyerTrack');
  const flyerDots = document.getElementById('flyerDots');
  if (flyerTrack) {
    const total = flyerTrack.children.length;
    let idx = 0;
    let timer;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      if (i === 0) dot.classList.add('is-active');
      dot.setAttribute('aria-label', `Ir a la ficha ${i + 1}`);
      dot.addEventListener('click', () => { goFlyer(i); resetTimer(); });
      flyerDots.appendChild(dot);
    }

    function goFlyer(i) {
      idx = (i + total) % total;
      flyerTrack.style.transform = `translateX(-${idx * 100}%)`;
      [...flyerDots.children].forEach((d, j) => d.classList.toggle('is-active', j === idx));
    }
    function startTimer() { timer = setInterval(() => goFlyer(idx + 1), 5000); }
    function resetTimer() { clearInterval(timer); startTimer(); }

    const prev = document.getElementById('flyerPrev');
    const next = document.getElementById('flyerNext');
    if (prev) prev.addEventListener('click', () => { goFlyer(idx - 1); resetTimer(); });
    if (next) next.addEventListener('click', () => { goFlyer(idx + 1); resetTimer(); });

    const carousel = document.getElementById('flyerCarousel');
    if (carousel) {
      carousel.addEventListener('mouseenter', () => clearInterval(timer));
      carousel.addEventListener('mouseleave', startTimer);
    }
    startTimer();
  }

  /* ---------- HEADER DINÁMICO AL HACER SCROLL ---------- */
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
    if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 500);
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- REVELADO AL HACER SCROLL ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- CONTADOR ANIMADO DE ESTADÍSTICAS ---------- */
  const statNumbers = document.querySelectorAll('.stat__number');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statsObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  statNumbers.forEach(el => statsObserver.observe(el));
});
