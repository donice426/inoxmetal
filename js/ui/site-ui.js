/* =========================================
   INOX METAL INGENIERÍA - UI COMPARTIDA
   Menú, header, carrito, contenido dinámico y reveal-on-scroll.
   Se incluye en TODAS las páginas públicas del sitio.
   Lee los datos a través de Inox.store (asíncrono) para que funcione
   igual con localStorage (hoy) o con PHP/MySQL (después).
   Espera "includes:loaded" porque el header, el carrito, etc. se
   insertan de forma asíncrona (ver js/ui/include.js).
   ========================================= */

document.addEventListener('includes:loaded', async () => {

  const { formatPrice, esc } = Inox.utils;

  /* ---------- CUENTA DE CLIENTE (estado en el header) ---------- */
  async function renderAccountState() {
    const small = document.getElementById('accountSmall');
    const label = document.getElementById('accountLabel');
    if (!small || !label) return;

    const customer = await Inox.customerAuth.current();
    if (customer) {
      const firstName = customer.name.split(' ')[0];
      small.textContent = 'Hola,';
      label.textContent = firstName;
    } else {
      small.textContent = 'Mi cuenta';
      label.textContent = 'Iniciar sesión';
    }
  }
  await renderAccountState();

  /* ---------- MENÚ DE PRODUCTOS Y FOOTER (dinámicos desde los datos) ---------- */
  async function buildProductMenus() {
    const categories = await Inox.store.categories.getAll();

    // Submenú del header: una columna por categoría, con sus líneas (items)
    const submenu = document.getElementById('mainSubmenu');
    if (submenu) {
      submenu.innerHTML = categories.map((cat) => {
        const items = cat.items || [];
        const links = items.length
          ? items.map((name) => `<a href="productos.html?cat=${cat.id}">${esc(name)}</a>`).join('')
          : `<a href="productos.html?cat=${cat.id}">Ver productos</a>`;
        return `
          <div class="submenu__col">
            <h4><span>${cat.icon}</span> ${esc(cat.name)}</h4>
            ${links}
          </div>`;
      }).join('');
      submenu.style.setProperty('--submenu-cols', categories.length);
    }

    // Categorías del footer
    const footerCats = document.getElementById('footerCategories');
    if (footerCats) {
      footerCats.innerHTML = categories
        .map((cat) => `<a href="productos.html?cat=${cat.id}">${esc(cat.name)}</a>`)
        .join('');
    }
  }
  await buildProductMenus();

  /* ---------- MENÚ MÓVIL ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('is-active');
      mainNav.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('.has-submenu > a').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 860) {
        e.preventDefault();
        link.parentElement.classList.toggle('is-open');
      }
    });
  });

  /* ---------- CARRITO DE COMPRAS ---------- */
  // El carrito es propio del navegador (se mantiene en localStorage tanto
  // en modo local como en api); al finalizar se crea un pedido vía Inox.store.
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

    cartItemsEl.innerHTML = cart.map((item) => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__img">${Inox.utils.productThumb(item)}</div>
        <div class="cart-item__info">
          <div class="cart-item__title">${esc(item.name)}</div>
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

  async function addToCart(id, button) {
    const product = await Inox.store.products.getById(id);
    if (!product || product.price === null) return;

    const existing = cart.find((item) => item.id === id);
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
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter((i) => i.id !== id);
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
    cartCheckout.addEventListener('click', async (e) => {
      e.preventDefault();
      if (cart.length === 0) return;

      const total = getCartTotal();
      await Inox.store.orders.add({
        id: Inox.utils.generateId('order'),
        date: new Date().toISOString(),
        items: cart.map((item) => ({ id: item.id, name: item.name, qty: item.qty, price: item.price })),
        total,
        status: 'Pendiente',
      });

      const lines = cart.map((item) => `- ${item.name} x${item.qty} (${formatPrice(item.price * item.qty)})`);
      const message = `Hola, quiero cotizar/comprar los siguientes productos:%0A${encodeURIComponent(lines.join('\n'))}%0A%0ATotal: ${formatPrice(total)}`;
      window.open(`https://wa.me/${Inox.utils.whatsapp}?text=${message}`, '_blank');

      cart = [];
      saveCart();
      renderCart();
      closeCart();
    });
  }

  renderCart();

  /* ---------- CONTENIDO PUBLICADO DESDE EL PANEL ---------- */
  /* Soluciones de ingeniería, Proyectos y Galería se administran en /admin
     y se leen desde Inox.store.content. Cada bloque solo actúa si su
     contenedor existe en la página actual; si no hay elementos, se muestra
     el estado vacío (placeholder) ya presente en el HTML. */
  function toggleContent(contentEl, emptyEl, hasItems) {
    if (contentEl) contentEl.hidden = !hasItems;
    if (emptyEl) emptyEl.hidden = hasItems;
  }

  // --- Soluciones de ingeniería ---
  async function renderSoluciones() {
    const grid = document.getElementById('solucionesGrid');
    if (!grid) return;
    const items = await Inox.store.content.soluciones.getAll();
    toggleContent(
      document.getElementById('solucionesContent'),
      document.getElementById('solucionesEmpty'),
      items.length > 0
    );
    grid.innerHTML = items.map((s) => `
      <article class="servicio-card is-visible">
        <span class="servicio-card__icon">${esc(s.icon) || '🛠️'}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.description)}</p>
      </article>
    `).join('');
  }
  await renderSoluciones();

  // --- Proyectos ---
  async function renderProyectos() {
    const grid = document.getElementById('proyectosGrid');
    if (!grid) return;
    const items = await Inox.store.content.proyectos.getAll();
    toggleContent(
      document.getElementById('proyectosContent'),
      document.getElementById('proyectosEmpty'),
      items.length > 0
    );
    grid.innerHTML = items.map((p) => `
      <article class="proyecto-card">
        <div class="proyecto-card__img">${p.image
          ? `<img src="${p.image}" alt="${esc(p.title)}" loading="lazy">`
          : '<span>🏗️</span>'}</div>
        <div class="proyecto-card__body">
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.description)}</p>
        </div>
      </article>
    `).join('');
  }
  await renderProyectos();

  // --- Galería ---
  async function renderGaleria() {
    const grid = document.getElementById('galeriaGrid');
    if (!grid) return;
    const items = await Inox.store.content.galeria.getAll();
    toggleContent(
      document.getElementById('galeriaContent'),
      document.getElementById('galeriaEmpty'),
      items.length > 0
    );
    grid.innerHTML = items.map((g) => `
      <figure class="galeria-item">
        <a href="${g.image}" target="_blank" rel="noopener">
          <img src="${g.image}" alt="${esc(g.caption)}" loading="lazy">
        </a>
        ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}
      </figure>
    `).join('');
  }
  await renderGaleria();

  /* ---------- CARRUSEL DE FICHAS / FLYERS (página Empresa) ---------- */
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
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- CONTADOR ANIMADO DE ESTADÍSTICAS ---------- */
  const statNumbers = document.querySelectorAll('.stat__number');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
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
  statNumbers.forEach((el) => statsObserver.observe(el));
});
