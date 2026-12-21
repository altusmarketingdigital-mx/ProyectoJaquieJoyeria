import React, { useState, useMemo } from 'react';
import { Eye, Award, Search, Filter } from 'lucide-react';

function formatOrderDate(rawDate) {
  if (!rawDate) return '—';
  const parts = String(rawDate).split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    const parsed = new Date(y, (m || 1) - 1, d || 1);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
    }
  }
  return rawDate;
}

export default function OrdersModule({
  orders,
  certificates = [],
  viewOrder,
  openCertModal,
  getStatusBadge,
  onOpenNewOrder,
  onStatusChange,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingStatusId, setEditingStatusId] = useState(null);

  const certOrderIds = useMemo(() => {
    return new Set((certificates || []).map((c) => c.orderId));
  }, [certificates]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        (order.id || '').toLowerCase().includes(q) ||
        (order.client || '').toLowerCase().includes(q) ||
        (order.clientName || '').toLowerCase().includes(q) ||
        (order.item || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  return (
    <div className="admin-content-area fade-in">
      <div className="admin-page-header">
        <h1>Gestión de Pedidos</h1>
        <button type="button" className="btn-admin-gold" onClick={onOpenNewOrder}>
          + Nuevo Pedido
        </button>
      </div>

      <div className="module-controls">
        <div className="search-bar search-bar-pill" style={{ maxWidth: '280px' }}>
          <Search size={17} color="#9ca3af" />
          <input
            type="text"
            placeholder="Buscar por folio o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-dropdown filter-pill">
          <Filter size={16} color="#9ca3af" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Todos los Estados</option>
            <option value="pending">Pendiente</option>
            <option value="processing">En Producción</option>
            <option value="completed">Listo para Entrega</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Artículo</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Certificado</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => {
              const hasCert = certOrderIds.has(order.id);
              const folioLabel = String(order.id || '').startsWith('#') ? order.id : `#${order.id}`;
              const displayName = order.clientName || (order.client ? order.client.split('@')[0] : 'Cliente');
              const amountText = String(order.total || '').replace(/\s*MXN$/i, '').trim();

              return (
                <tr key={order.id}>
                  <td className="folio-cell">{folioLabel}</td>
                  <td className="date-cell">{formatOrderDate(order.date)}</td>
                  <td>
                    <div className="client-cell-name">{displayName}</div>
                    <div className="client-cell-email">{order.client}</div>
                  </td>
                  <td>{order.item}</td>
                  <td className="total-cell">
                    <div>{amountText}</div>
                    {amountText !== 'Por cotizar' && <span className="total-currency">MXN</span>}
                  </td>
                  <td>
                    {editingStatusId === order.id && onStatusChange ? (
                      <select
                        value={order.status}
                        onChange={(e) => {
                          onStatusChange(order.id, e.target.value);
                          setEditingStatusId(null);
                        }}
                        onBlur={() => setEditingStatusId(null)}
                        autoFocus
                        className="status-inline-select"
                      >
                        <option value="pending">Pendiente</option>
                        <option value="processing">En Producción</option>
                        <option value="completed">Listo para Entrega</option>
                      </select>
                    ) : (
                      getStatusBadge(order.status)
                    )}
                  </td>
                  <td>
                    <span className={hasCert ? 'cert-flag-yes' : 'cert-flag-no'}>
                      {hasCert ? 'Sí' : 'No'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                      {onStatusChange && (
                        <button
                          type="button"
                          className="btn-icon-soft"
                          onClick={() => setEditingStatusId(editingStatusId === order.id ? null : order.id)}
                          title="Cambiar Estado"
                        >
                          <Filter size={16} />
                        </button>
                      )}
                      <button type="button" className="btn-icon-soft" onClick={() => viewOrder(order.id)} title="Ver Detalles">
                        <Eye size={16} />
                      </button>
                      <button type="button" className="btn-icon-soft" onClick={() => openCertModal(order.id)} title="Generar Certificado">
                        <Award size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                  No se encontraron pedidos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
