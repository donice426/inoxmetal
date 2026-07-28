/* =========================================
   INOX METAL INGENIERÍA - DASHBOARD DEL PANEL
   ========================================= */

document.addEventListener('includes:loaded', async () => {
  const [products, categories, orders] = await Promise.all([
    Inox.store.products.getAll(),
    Inox.store.categories.getAll(),
    Inox.store.orders.getAll(),
  ]);

  const statsEl = document.getElementById('adminStats');
  const totalVentas = orders.reduce((sum, o) => sum + o.total, 0);

  statsEl.innerHTML = `
    <div class="admin-stat-card"><strong>${products.length}</strong><span>Productos publicados</span></div>
    <div class="admin-stat-card"><strong>${categories.length}</strong><span>Categorías</span></div>
    <div class="admin-stat-card"><strong>${orders.length}</strong><span>Pedidos recibidos</span></div>
    <div class="admin-stat-card"><strong>${Inox.utils.formatPrice(totalVentas)}</strong><span>Ventas registradas</span></div>
  `;

  const recentOrdersEl = document.getElementById('recentOrders');
  const ordersEmpty = document.getElementById('ordersEmpty');

  if (orders.length === 0) {
    ordersEmpty.hidden = false;
  } else {
    recentOrdersEl.innerHTML = orders.slice(0, 5).map((order) => `
      <tr>
        <td>#${order.id.slice(-6)}</td>
        <td>${new Date(order.date).toLocaleDateString('es-CL')}</td>
        <td>${order.items.map((i) => `${i.name} x${i.qty}`).join(', ')}</td>
        <td>${Inox.utils.formatPrice(order.total)}</td>
        <td><span class="admin-badge admin-badge--${order.status.toLowerCase()}">${order.status}</span></td>
      </tr>
    `).join('');
  }
});
