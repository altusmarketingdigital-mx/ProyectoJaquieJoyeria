import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Users,
  Package,
  Sparkles,
  Edit2,
  Mail,
  Calendar,
  Phone,
  X,
  Copy,
  ExternalLink,
  Check,
  QrCode,
} from 'lucide-react';
import { getClients, createClientRecord, updateClientRecord, getOrders } from '../../services/api';

const AVATAR_COLORS = [
  '#22c55e',
  '#e11d48',
  '#06b6d4',
  '#6366f1',
  '#f97316',
  '#b45309',
  '#9333ea',
  '#0ea5e9',
];

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
}

/** Deterministic offline SVG QR pattern with standard finder squares for visual preview */
function PortalQrSvg({ value, size = 180 }) {
  const dim = 21;
  const cells = [];
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r, c, sr, sc) => {
    const dr = r - sr;
    const dc = c - sc;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  for (let r = 0; r < dim; r += 1) {
    for (let c = 0; c < dim; c += 1) {
      const f1 = isFinder(r, c, 0, 0);
      const f2 = isFinder(r, c, 0, dim - 7);
      const f3 = isFinder(r, c, dim - 7, 0);
      let dark = false;
      if (f1 !== null) dark = f1;
      else if (f2 !== null) dark = f2;
      else if (f3 !== null) dark = f3;
      else if ((r === 7 || c === 7) && (r < 8 || c < 8 || r > dim - 9 || c > dim - 9)) dark = false;
      else {
        const bit = ((hash >>> ((r * dim + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        dark = bit === 1;
      }
      if (dark) cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#051F34" />);
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${dim + 2} ${dim + 2}`}
      style={{ background: '#fff', borderRadius: '12px', border: '1px solid #ece8e1' }}
      aria-label={`Código QR para ${value}`}
    >
      {cells}
    </svg>
  );
}

export default function ClientsModule() {
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [notice, setNotice] = useState('');

  const [showNewModal, setShowNewModal] = useState(false);
  const [newClientForm, setNewClientForm] = useState({ name: '', email: '', phone: '' });
  const [formError, setFormError] = useState('');

  const [editingClient, setEditingClient] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', birthDate: '', phone: '', email: '' });
  const [editError, setEditError] = useState('');

  const [selectedClient, setSelectedClient] = useState(null);
  const [qrClient, setQrClient] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const loadData = async () => {
    try {
      const [clientsData, ordersData] = await Promise.all([getClients(), getOrders()]);
      setClients(Array.isArray(clientsData) ? clientsData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      setError('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setFormError('');
    const res = await createClientRecord(newClientForm);
    if (res.ok) {
      setShowNewModal(false);
      setNewClientForm({ name: '', email: '', phone: '' });
      await loadData();
      showToast('Cliente registrado correctamente.');
    } else {
      setFormError(res.error || 'No se pudo registrar el cliente');
    }
  };

  const openEditModal = (client) => {
    setEditError('');
    setEditingClient(client);
    setEditForm({
      name: client.name || '',
      birthDate: client.birthDate || '',
      phone: client.phone || '',
      email: client.email || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    const res = await updateClientRecord(editingClient.id, {
      ...editForm,
      originalEmail: editingClient.email,
    });
    if (res.ok) {
      setEditingClient(null);
      await loadData();
      showToast('Cambios guardados en el perfil del cliente.');
    } else {
      setEditError(res.error || 'No se pudieron guardar los cambios');
    }
  };

  const getPortalUrl = (client) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/portal/${encodeURIComponent(client.id)}`;
  };

  const handleSendLink = async (client) => {
    const url = getPortalUrl(client);
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedId(client.id);
      setTimeout(() => setCopiedId(null), 2200);
      showToast(`Enlace del portal copiado para ${client.name || client.email}`);
    } catch {
      showToast(`Enlace listo: ${url}`);
    }
  };

  const filteredClients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        (c.email || '').toLowerCase().includes(q) ||
        (c.name || '').toLowerCase().includes(q)
    );
  }, [clients, searchTerm]);

  const clientsWithOrders = clients.filter((c) => (c.totalOrders || 0) > 0).length;
  const newThisMonth = clients.length;

  const selectedClientOrders = selectedClient
    ? orders.filter((o) => (o.client || '').toLowerCase() === selectedClient.email.toLowerCase())
    : [];

  if (loading) {
    return (
      <div className="admin-content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="admin-spinner" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="admin-content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'red' }}>
        {error}
      </div>
    );
  }

  return (
    <div className="admin-content-area fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Directorio de Clientes</h1>
          <p className="admin-page-subtitle">{clients.length} clientes registrados</p>
        </div>
        <button
          type="button"
          className="btn-admin-gold"
          onClick={() => { setFormError(''); setShowNewModal(true); }}
        >
          + Nuevo Cliente
        </button>
      </div>

      {notice && <div className="admin-toast">{notice}</div>}

      <div className="clients-compact-stats">
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-purple"><Users size={20} /></div>
          <div>
            <div className="compact-stat-value">{clients.length}</div>
            <div className="compact-stat-label">Total Clientes</div>
          </div>
        </div>
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-tan"><Package size={20} /></div>
          <div>
            <div className="compact-stat-value">{clientsWithOrders}</div>
            <div className="compact-stat-label">Con Pedidos</div>
          </div>
        </div>
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-gold"><Sparkles size={20} /></div>
          <div>
            <div className="compact-stat-value">{newThisMonth}</div>
            <div className="compact-stat-label">Nuevos este mes</div>
          </div>
        </div>
      </div>

      <div className="module-controls">
        <div className="search-bar search-bar-pill" style={{ maxWidth: '340px' }}>
          <Search size={17} color="#4f46e5" />
          <input
            type="text"
            placeholder="Buscar por correo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Registro</th>
              <th>Pedidos</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client, idx) => {
              const count = client.totalOrders || 0;
              return (
                <tr key={client.id}>
                  <td>
                    <div className="client-cell">
                      <div
                        className="client-row-avatar"
                        style={{ backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                      >
                        {(client.name || client.email || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="client-cell-name">{client.name || client.email.split('@')[0]}</div>
                        <div className="client-cell-email">{client.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#4b5563', fontSize: '0.88rem' }}>{formatShortDate(client.createdAt)}</td>
                  <td>
                    <span className="pill-soft-orders">
                      <Package size={13} />
                      {count} {count === 1 ? 'pedido' : 'pedidos'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="client-row-actions">
                      <button type="button" className="btn-row-pill btn-row-edit" onClick={() => openEditModal(client)}>
                        <Edit2 size={13} />
                        <span>Editar</span>
                      </button>
                      <button type="button" className="btn-row-pill btn-row-profile" onClick={() => setSelectedClient(client)}>
                        <span>Ver Perfil</span>
                      </button>
                      <button type="button" className="btn-row-pill btn-row-qr" onClick={() => setQrClient(client)}>
                        <QrCode size={13} />
                        <span>QR Portal</span>
                      </button>
                      <button type="button" className="btn-row-pill btn-row-send" onClick={() => handleSendLink(client)}>
                        {copiedId === client.id ? <Check size={13} /> : <Mail size={13} />}
                        <span>{copiedId === client.id ? 'Copiado' : 'Enviar Link'}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredClients.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                  No se encontraron clientes.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Nuevo Cliente */}
      {showNewModal && (
        <div className="modal-overlay" onClick={() => setShowNewModal(false)}>
          <div className="modal-content-glass admin-modal-card" style={{ maxWidth: '460px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3>Registrar Nuevo Cliente</h3>
                <p className="admin-modal-sub">Crea un perfil para darle acceso al portal exclusivo</p>
              </div>
              <button type="button" className="modal-close-circle" onClick={() => setShowNewModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateClient}>
              <div className="admin-form-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  className="glass-input"
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                  placeholder="Ej. María López"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  value={newClientForm.email}
                  onChange={(e) => setNewClientForm({ ...newClientForm, email: e.target.value })}
                  placeholder="cliente@ejemplo.com"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>WhatsApp / Teléfono</label>
                <input
                  type="tel"
                  className="glass-input"
                  value={newClientForm.phone}
                  onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                  placeholder="+52 33 1234 5678"
                />
              </div>
              {formError && <p style={{ color: '#c0392b', fontSize: '0.85rem', marginBottom: '12px' }}>{formError}</p>}
              <div className="admin-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setShowNewModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-admin-gold">
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Cliente (matches video frame 15) */}
      {editingClient && (
        <div className="modal-overlay" onClick={() => setEditingClient(null)}>
          <div className="modal-content-glass admin-modal-card" style={{ maxWidth: '480px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3>Editar Cliente</h3>
                <p className="admin-modal-sub">{editingClient.email}</p>
              </div>
              <button type="button" className="modal-close-circle" onClick={() => setEditingClient(null)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="admin-form-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  className="glass-input"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Ej. María Sánchez"
                  required
                />
              </div>
              <div className="admin-form-grid-2">
                <div className="admin-form-group">
                  <label>Fecha de Nacimiento</label>
                  <input
                    type="date"
                    className="glass-input"
                    value={editForm.birthDate}
                    onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>WhatsApp</label>
                  <input
                    type="tel"
                    className="glass-input"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    placeholder="+52 123 456 7890"
                  />
                </div>
              </div>
              <div className="admin-form-group">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  placeholder="cliente@gmail.com"
                  required
                />
              </div>
              {editError && <p style={{ color: '#c0392b', fontSize: '0.85rem', marginBottom: '12px' }}>{editError}</p>}
              <div className="admin-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setEditingClient(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-admin-gold">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Perfil de Cliente */}
      {selectedClient && (
        <div className="modal-overlay" onClick={() => setSelectedClient(null)}>
          <div className="modal-content-glass admin-modal-card" style={{ maxWidth: '520px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3>Perfil del Cliente</h3>
                <p className="admin-modal-sub">{selectedClient.email}</p>
              </div>
              <button type="button" className="modal-close-circle" onClick={() => setSelectedClient(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ marginBottom: '18px', lineHeight: 1.75, fontSize: '0.92rem' }}>
              <p><strong>Nombre:</strong> {selectedClient.name || selectedClient.email.split('@')[0]}</p>
              <p><Mail size={14} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#c89d46' }} />{selectedClient.email}</p>
              {selectedClient.phone && (
                <p><Phone size={14} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#c89d46' }} />{selectedClient.phone}</p>
              )}
              <p><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '6px', color: '#c89d46' }} />Registrado: {formatShortDate(selectedClient.createdAt)}</p>
            </div>
            <h4 style={{ marginBottom: '10px', borderTop: '1px solid #f0eee9', paddingTop: '14px', fontSize: '0.95rem' }}>
              Historial de Pedidos ({selectedClientOrders.length})
            </h4>
            {selectedClientOrders.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
                {selectedClientOrders.map((ord) => (
                  <div key={ord.id} style={{ padding: '10px 12px', background: '#faf9f7', borderRadius: '10px', border: '1px solid #f0eee9', fontSize: '0.88rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span style={{ color: '#c89d46' }}>#{ord.id}</span>
                      <span>{ord.total}</span>
                    </div>
                    <div style={{ color: '#374151', marginTop: '4px' }}>{ord.item}</div>
                    <div style={{ color: '#888', fontSize: '0.78rem', marginTop: '2px' }}>Fecha: {ord.date}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#888', fontSize: '0.9rem' }}>Este cliente aún no tiene pedidos registrados.</p>
            )}
            <div className="admin-modal-actions" style={{ marginTop: '20px' }}>
              <a
                href={`/portal/${encodeURIComponent(selectedClient.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-row-pill btn-row-qr"
                style={{ padding: '9px 16px', textDecoration: 'none' }}
              >
                <ExternalLink size={14} /> Abrir Portal
              </a>
              <button type="button" className="btn-admin-gold" onClick={() => setSelectedClient(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal QR del Portal */}
      {qrClient && (
        <div className="modal-overlay" onClick={() => setQrClient(null)}>
          <div className="modal-content-glass admin-modal-card" style={{ maxWidth: '420px', width: '92%', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header" style={{ textAlign: 'left' }}>
              <div>
                <h3>QR del Portal</h3>
                <p className="admin-modal-sub">{qrClient.name || qrClient.email}</p>
              </div>
              <button type="button" className="modal-close-circle" onClick={() => setQrClient(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0 18px' }}>
              <PortalQrSvg value={getPortalUrl(qrClient)} size={190} />
            </div>

            <div
              style={{
                background: '#f7f7f9',
                border: '1px solid #ececef',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '0.78rem',
                color: '#4b5563',
                wordBreak: 'break-all',
                marginBottom: '18px',
              }}
            >
              {getPortalUrl(qrClient)}
            </div>

            <div className="admin-modal-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn-row-pill btn-row-send" style={{ padding: '10px 16px' }} onClick={() => handleSendLink(qrClient)}>
                <Copy size={14} /> Copiar Enlace
              </button>
              <a
                href={`/portal/${encodeURIComponent(qrClient.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-admin-gold"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={14} /> Ver Portal
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
