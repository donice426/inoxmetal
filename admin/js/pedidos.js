/* =========================================
   INOX METAL INGENIERÍA - GESTIÓN DE PEDIDOS (PANEL)
   ========================================= */

document.addEventListener('includes:loaded', () => {
  const tableBody = document.getElementById('ordersTable');
  const emptyState = document.getElementById('ordersEmpty');
  const STATUSES = ['Pendiente', 'Completado', 'Cancelado'];

  function render() {
    const orders = StoreData.getOrders();
    emptyState.hidden = orders.length !== 0;

    tableBody.innerHTML = orders.map(order => `
      <tr data-id="${order.id}">
        <td>#${order.id.slice(-6)}</td>
        <td>${new Date(order.date).toLocaleString('es-CL')}</td>
        <td>${order.items.map(i => `${i.name} x${i.qty}`).join(', ')}</td>
        <td>${StoreData.formatPrice(order.total)}</td>
        <td>
          <select class="status-select" data-id="${order.id}">
            ${STATUSES.map(s => `<option value="${s}" ${s === order.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td>
          <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete-order" data-id="${order.id}">🗑️ Eliminar</button>
        </td>
      </tr>
    `).join('');
  }

  tableBody.addEventListener('change', (e) => {
    if (!e.target.matches('.status-select')) return;
    const orders = StoreData.getOrders();
    const order = orders.find(o => o.id === e.target.dataset.id);
    if (!order) return;
    order.status = e.target.value;
    StoreData.saveOrders(orders);
    showAdminToast('Estado del pedido actualizado');
  });

  tableBody.addEventListener('click', (e) => {
    if (!e.target.matches('.btn-delete-order')) return;
    if (!confirm('¿Eliminar este pedido del registro?')) return;
    const orders = StoreData.getOrders().filter(o => o.id !== e.target.dataset.id);
    StoreData.saveOrders(orders);
    render();
    showAdminToast('Pedido eliminado');
  });

  render();
});
