import React, { useState, useEffect } from 'react';
import { Search, Mail, Calendar, Hash, X, Phone } from 'lucide-react';
import { getClients, createClientRecord, getOrders } from '../../services/api';

export default function ClientsModule() {
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [showNewModal, setShowNewModal] = useState(false);
  const [newClientForm, setNewClientForm] = useState({ name: '', email: '', phone: '' });
  const [formError, setFormError] = useState('');

  const [selectedClient, setSelectedClient] = useState(null);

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

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setFormError('');
    const res = await createClientRecord(newClientForm);
    if (res.ok) {
      setShowNewModal(false);
      setNewClientForm({ name: '', email: '', phone: '' });
      await loadData();
    } else {
      setFormError(res.error || 'No se pudo registrar el cliente');
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedClientOrders = selectedClient
    ? orders.filter((o) => (o.client || '').toLowerCase() === selectedClient.email.toLowerCase())
    : [];

  if (loading)
    return (
      <div className="admin-content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        Cargando clientes...
      </div>
    );
  if (error)
    return (
      <div className="admin-content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'red' }}>
        {error}
      </div>
    );

  return (
    <div className="admin-content-area fade-in">
      <div className="admin-page-header">
        <h1>Directorio de Clientes</h1>
        <button className="btn-premium filled small" onClick={() => { setFormError(''); setShowNewModal(true); }}>
          + Nuevo Cliente
        </button>
      </div>

      <div className="module-controls">
        <div className="search-bar" style={{ width: '100%', maxWidth: '400px' }}>
          <Search size={18} color="#aaa" />
          <input
            type="text"
            placeholder="Buscar cliente por nombre o correo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="clients-grid mt-20">
        {filteredClients.map((client) => (
          <div key={client.id} className="client-card">
            <div className="client-avatar">{(client.name || client.email).charAt(0).toUpperCase()}</div>
            <div className="client-info">
              <h3>{client.name || client.email.split('@')[0]}</h3>
              <p><Mail size={14} /> {client.email}</p>
              <div className="client-stats">
                <span><Calendar size={14} /> {new Date(client.createdAt).toLocaleDateString()}</span>
                <span className="orders-badge"><Hash size={14} /> {client.totalOrders} Pedidos</span>
              </div>
            </div>
            <button className="btn-icon-soft mt-10" onClick={() => setSelectedClient(client)}>
              Ver Perfil
            </button>
          </div>
        ))}
        {filteredClients.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#888' }}>
            No se encontraron clientes.
          </div>
        )}
      </div>

      {/* Modal Nuevo Cliente */}
      {showNewModal && (
        <div className="modal-overlay" onClick={() => setShowNewModal(false)}>
          <div className="modal-content-glass" style={{ maxWidth: '460px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Registrar Nuevo Cliente</h3>
              <button type="button" onClick={() => setShowNewModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateClient}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#555' }}>Nombre Completo</label>
                <input
                  type="text"
                  className="glass-input"
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                  placeholder="Ej. María López"
                  required
                />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#555' }}>Correo Electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  value={newClientForm.email}
                  onChange={(e) => setNewClientForm({ ...newClientForm, email: e.target.value })}
                  placeholder="cliente@ejemplo.com"
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#555' }}>Teléfono (Opcional)</label>
                <input
                  type="tel"
                  className="glass-input"
                  value={newClientForm.phone}
                  onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                  placeholder="33 1234 5678"
                />
              </div>
              {formError && <p style={{ color: '#c0392b', fontSize: '0.85rem', marginBottom: '12px' }}>{formError}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-secondary" style={{ padding: '10px 18px', border: 'none' }} onClick={() => setShowNewModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-premium filled small" style={{ padding: '10px 22px' }}>
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Perfil de Cliente */}
      {selectedClient && (
        <div className="modal-overlay" onClick={() => setSelectedClient(null)}>
          <div className="modal-content-glass" style={{ maxWidth: '520px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0 }}>Perfil del Cliente</h3>
              <button type="button" onClick={() => setSelectedClient(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ marginBottom: '18px', lineHeight: 1.7 }}>
              <p><strong>Nombre:</strong> {selectedClient.name || selectedClient.email.split('@')[0]}</p>
              <p><Mail size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />{selectedClient.email}</p>
              {selectedClient.phone && (
                <p><Phone size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />{selectedClient.phone}</p>
              )}
              <p><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />Registrado: {new Date(selectedClient.createdAt).toLocaleDateString()}</p>
            </div>
            <h4 style={{ marginBottom: '10px', borderTop: '1px solid #eee', paddingTop: '14px' }}>
              Historial de Pedidos ({selectedClientOrders.length})
            </h4>
            {selectedClientOrders.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
                {selectedClientOrders.map((ord) => (
                  <div key={ord.id} style={{ padding: '10px 12px', background: '#f8f8f8', borderRadius: '8px', fontSize: '0.88rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span>{ord.id}</span>
                      <span>{ord.total}</span>
                    </div>
                    <div style={{ color: '#555', marginTop: '4px' }}>{ord.item}</div>
                    <div style={{ color: '#888', fontSize: '0.78rem', marginTop: '2px' }}>Fecha: {ord.date} · Estado: {ord.status}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#888', fontSize: '0.9rem' }}>Este cliente aún no tiene pedidos registrados.</p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
              <button type="button" className="btn-premium filled small" style={{ padding: '8px 20px' }} onClick={() => setSelectedClient(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
