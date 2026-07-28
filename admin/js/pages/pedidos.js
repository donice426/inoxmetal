/* =========================================
   INOX METAL INGENIERÍA - GESTIÓN DE PEDIDOS (PANEL)
   ========================================= */

document.addEventListener('includes:loaded', async () => {
  const tableBody = document.getElementById('ordersTable');
  const emptyState = document.getElementById('ordersEmpty');
  const STATUSES = ['Pendiente', 'Completado', 'Cancelado'];

  async function render() {
    const orders = await Inox.store.orders.getAll();
    emptyState.hidden = orders.length !== 0;

    tableBody.innerHTML = orders.map((order) => `
      <tr data-id="${order.id}">
        <td>#${order.id.slice(-6)}</td>
        <td>${new Date(order.date).toLocaleString('es-CL')}</td>
        <td>${order.items.map((i) => `${i.name} x${i.qty}`).join(', ')}</td>
        <td>${Inox.utils.formatPrice(order.total)}</td>
        <td>
          <select class="status-select" data-id="${order.id}">
            ${STATUSES.map((s) => `<option value="${s}" ${s === order.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td>
          <button class="admin-btn admin-btn--danger admin-btn--sm btn-delete-order" data-id="${order.id}">🗑️ Eliminar</button>
        </td>
      </tr>
    `).join('');
  }

  tableBody.addEventListener('change', async (e) => {
    if (!e.target.matches('.status-select')) return;
    await Inox.store.orders.updateStatus(e.target.dataset.id, e.target.value);
    showAdminToast('Estado del pedido actualizado');
  });

  tableBody.addEventListener('click', async (e) => {
    if (!e.target.matches('.btn-delete-order')) return;
    if (!confirm('¿Eliminar este pedido del registro?')) return;
    await Inox.store.orders.remove(e.target.dataset.id);
    render();
    showAdminToast('Pedido eliminado');
  });

  render();
});
