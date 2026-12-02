import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Gem, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  Eye, 
  Award,
  TrendingUp,
  UserPlus
} from 'lucide-react';
import './AdminDashboard.css';

import OrdersModule from '../components/admin/OrdersModule';
import ClientsModule from '../components/admin/ClientsModule';
import SettingsModule from '../components/admin/SettingsModule';
import CertificatesModule from '../components/admin/CertificatesModule';
import CatalogModule from '../components/admin/CatalogModule';
import HomeCMSModule from '../components/admin/HomeCMSModule';
import { getOrders, getClients, createCustomOrder, updateOrderStatus, createCertificate, openCertificateDocument, getStoreSettings } from '../services/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [clientCount, setClientCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [certRefreshKey, setCertRefreshKey] = useState(0);
  const [darkMode, setDarkMode] = useState(() => getStoreSettings().darkMode);

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [newOrderForm, setNewOrderForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    producto: 'Anillo de Compromiso',
    material: 'Oro Amarillo 14K',
    talla: '7',
    total: '',
    status: 'pending',
    mensaje: ''
  });
  
  const [showCertModal, setShowCertModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [certData, setCertData] = useState({ 
    orderId: '', 
    modelo: '',
    material: '', 
    weight: '', 
    carat: '',
    pureza: '',
    color: '',
    corte: '',
    piedraNatural: '',
    imagenJoyaUrl: '',
    gemDetails: '' 
  });

  const [currentView, setCurrentView] = useState('dashboard');
  
  const loadDashboardData = async () => {
    try {
      const token = localStorage.getItem('jwt');
      if (!token) {
        navigate('/login');
        return;
      }
      
      const [ordersData, clientsData] = await Promise.all([getOrders(), getClients()]);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setClientCount(Array.isArray(clientsData) ? clientsData.length : 0);
    } catch (err) {
      setError("Error al cargar los pedidos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [navigate]);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    const res = await createCustomOrder({
      userId: 'admin',
      productId: newOrderForm.producto,
      customization: {
        ...newOrderForm,
        total: newOrderForm.total ? `$${Number(newOrderForm.total).toLocaleString('es-MX')} MXN` : 'Por cotizar'
      }
    });
    if (res.ok) {
      setShowOrderModal(false);
      setNewOrderForm({
        nombre: '',
        email: '',
        telefono: '',
        producto: 'Anillo de Compromiso',
        material: 'Oro Amarillo 14K',
        talla: '7',
        total: '',
        status: 'pending',
        mensaje: ''
      });
      await loadDashboardData();
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    await updateOrderStatus(orderId, newStatus);
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o)));
  };

  const handleLogout = () => {
    localStorage.removeItem('jwt');
    navigate('/login');
  };

  const viewOrder = (id) => {
    navigate(`/quotation/${id.replace('JT-', '')}`);
  };

  const openCertModal = (orderId) => {
    setSelectedOrder(orderId);
    setCertData({ 
      orderId: '', 
      modelo: '',
      material: '', 
      weight: '', 
      carat: '',
      pureza: '',
      color: '',
      corte: '',
      piedraNatural: '',
      imagenJoyaUrl: '',
      gemDetails: '' 
    });
    setShowCertModal(true);
  };

  const handleCertGenerate = async (e) => {
    e.preventDefault();
    const targetOrderId = selectedOrder || certData.orderId;
    if (!targetOrderId) {
      alert('Por favor ingrese el Folio del Pedido');
      return;
    }
    
    try {
      const result = await createCertificate(targetOrderId, certData);
      if (result.ok) {
        alert('Certificado generado exitosamente');
        setShowCertModal(false);
        setCertRefreshKey(k => k + 1);
        openCertificateDocument(targetOrderId, result.certificate || null);
      } else {
        alert('Error al generar el certificado. Verifique que el Folio sea correcto.');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="status-badge status-pending">Pendiente</span>;
      case 'processing': return <span className="status-badge status-processing">En Producción</span>;
      case 'completed': return <span className="status-badge status-completed">Completado</span>;
      default: return <span className="status-badge">{status}</span>;
    }
  };

  if (loading) return <div className="loading" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Cargando...</div>;
  if (error) return <div className="error" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'red' }}>{error}</div>;

  const filteredDashboardOrders = globalSearch.trim()
    ? orders.filter(
        o =>
          (o.id || '').toLowerCase().includes(globalSearch.toLowerCase()) ||
          (o.client || '').toLowerCase().includes(globalSearch.toLowerCase()) ||
          (o.item || '').toLowerCase().includes(globalSearch.toLowerCase())
      )
    : orders;

  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

  const totalSalesAmount = orders.reduce((acc, o) => {
    const num = parseFloat(String(o.total || '').replace(/[^0-9.]/g, ''));
    return acc + (Number.isFinite(num) ? num : 0);
  }, 0);

  const renderContent = () => {
    if (currentView === 'pedidos') {
      return (
        <OrdersModule
          orders={orders}
          viewOrder={viewOrder}
          openCertModal={openCertModal}
          getStatusBadge={getStatusBadge}
          onOpenNewOrder={() => setShowOrderModal(true)}
          onStatusChange={handleOrderStatusChange}
        />
      );
    }
    if (currentView === 'clientes') {
      return <ClientsModule />;
    }
    if (currentView === 'catalogo') {
      return <CatalogModule />;
    }
    if (currentView === 'inicio_cms') {
      return <HomeCMSModule />;
    }
    if (currentView === 'certificados') {
      return <CertificatesModule openCertModal={openCertModal} refreshKey={certRefreshKey} />;
    }
    if (currentView === 'ajustes') {
      return <SettingsModule onDarkModeChange={setDarkMode} />;
    }

    // Default dashboard view
    return (
      <div className="admin-content-area">
        <div className="admin-page-header">
          <h1>Resumen General</h1>
          <button className="btn-premium filled small" onClick={() => setShowOrderModal(true)}>+ Nuevo Pedido</button>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-title">Ventas del Mes</span>
              <div className="stat-icon"><TrendingUp size={20} /></div>
            </div>
            <div className="stat-value">${totalSalesAmount.toLocaleString('es-MX')}</div>
            <div className="stat-trend trend-up">↑ 12% vs mes anterior</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-title">Pedidos Activos</span>
              <div className="stat-icon"><ShoppingBag size={20} /></div>
            </div>
            <div className="stat-value">{orders.length}</div>
            <div className="stat-trend trend-up">↑ {pendingOrdersCount} pendientes</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-header">
              <span className="stat-title">Clientes Registrados</span>
              <div className="stat-icon"><UserPlus size={20} /></div>
            </div>
            <div className="stat-value">{clientCount}</div>
            <div className="stat-trend trend-up">Directorio activo</div>
          </div>
        </div>

        <h3 className="section-title">Pedidos Recientes</h3>
        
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
                <th style={{textAlign: 'right'}}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredDashboardOrders.map(order => (
                <tr key={order.id}>
                  <td style={{fontWeight: '600'}}>{order.id}</td>
                  <td>{order.date}</td>
                  <td>{order.client}</td>
                  <td>{order.item}</td>
                  <td style={{fontWeight: '500'}}>{order.total}</td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td style={{textAlign: 'right'}}>
                    <div className="action-buttons" style={{justifyContent: 'flex-end'}}>
                      <button className="btn-icon-soft" onClick={() => viewOrder(order.id)} title="Ver Detalles">
                        <Eye size={18} />
                      </button>
                      <button className="btn-icon-soft" onClick={() => openCertModal(order.id)} title="Generar Certificado">
                        <Award size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDashboardOrders.length === 0 && (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center', padding: '40px', color: '#888'}}>
                    No hay pedidos recientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className={`admin-layout ${darkMode ? 'admin-dark' : ''}`}>
      
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-brand">JT</h2>
          <span className="sidebar-subtitle">Admin Panel</span>
        </div>
        
        <nav className="sidebar-nav">
          <div className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentView('dashboard')}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div className={`nav-item ${currentView === 'pedidos' ? 'active' : ''}`} onClick={() => setCurrentView('pedidos')}>
            <ShoppingBag size={20} />
            <span>Pedidos</span>
          </div>
          <div className={`nav-item ${currentView === 'clientes' ? 'active' : ''}`} onClick={() => setCurrentView('clientes')}>
            <Users size={20} />
            <span>Clientes</span>
          </div>
          <div className={`nav-item ${currentView === 'catalogo' ? 'active' : ''}`} onClick={() => setCurrentView('catalogo')}>
            <Gem size={20} />
            <span>Catálogo</span>
          </div>
          <div className={`nav-item ${currentView === 'inicio_cms' ? 'active' : ''}`} onClick={() => setCurrentView('inicio_cms')}>
            <LayoutDashboard size={20} />
            <span>Página Inicio</span>
          </div>
          <div className={`nav-item ${currentView === 'certificados' ? 'active' : ''}`} onClick={() => setCurrentView('certificados')}>
            <Award size={20} />
            <span>Certificados</span>
          </div>
          <div className={`nav-item ${currentView === 'ajustes' ? 'active' : ''}`} onClick={() => setCurrentView('ajustes')}>
            <Settings size={20} />
            <span>Ajustes</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="topbar-search">
            <Search size={18} color="#aaa" />
            <input
              type="text"
              placeholder="Buscar pedidos, clientes..."
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                if (currentView !== 'dashboard') setCurrentView('dashboard');
              }}
            />
          </div>
          <div className="topbar-actions" style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowNotifications(s => !s)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', padding: '4px' }}
              title="Notificaciones"
            >
              <Bell size={20} color="#555" />
              {pendingOrdersCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  background: '#c9a66b',
                  color: '#fff',
                  fontSize: '0.65rem',
                  width: '15px',
                  height: '15px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {pendingOrdersCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div style={{
                position: 'absolute',
                top: '44px',
                right: '0',
                width: '280px',
                background: '#fff',
                border: '1px solid #e5e5e5',
                borderRadius: '10px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                padding: '14px',
                zIndex: 50
              }}>
                <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '0.9rem' }}>Notificaciones</div>
                <p style={{ fontSize: '0.84rem', color: '#555', marginBottom: '10px' }}>
                  Tienes <strong>{pendingOrdersCount}</strong> pedido(s) pendiente(s) y <strong>{orders.length}</strong> pedido(s) en total.
                </p>
                <button
                  type="button"
                  className="btn-premium filled small"
                  style={{ width: '100%', padding: '8px 12px', fontSize: '0.8rem' }}
                  onClick={() => { setShowNotifications(false); setCurrentView('pedidos'); }}
                >
                  Ir a Pedidos
                </button>
              </div>
            )}
            <div className="profile-avatar" title="Administrador">A</div>
          </div>
        </header>

        {/* CONTENT AREA */}
        {renderContent()}
      </main>

      {/* NEW ORDER MODAL */}
      {showOrderModal && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '20px 0' }} onClick={() => setShowOrderModal(false)}>
          <div className="modal-content-glass" style={{ maxWidth: '540px', margin: 'auto', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '5px' }}>Registrar Nuevo Pedido</h3>
            <p style={{ marginBottom: '18px', color: '#666', fontSize: '0.9rem' }}>Crea un nuevo pedido personalizado en el sistema.</p>
            <form onSubmit={handleCreateOrder}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Nombre del Cliente</label>
                  <input type="text" className="glass-input" value={newOrderForm.nombre} onChange={e => setNewOrderForm({...newOrderForm, nombre: e.target.value})} placeholder="Ej. Laura Gómez" required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Correo del Cliente</label>
                  <input type="email" className="glass-input" value={newOrderForm.email} onChange={e => setNewOrderForm({...newOrderForm, email: e.target.value})} placeholder="cliente@ejemplo.com" required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Tipo de Pieza</label>
                  <select className="glass-input" value={newOrderForm.producto} onChange={e => setNewOrderForm({...newOrderForm, producto: e.target.value})}>
                    <option value="Anillo de Compromiso">Anillo de Compromiso</option>
                    <option value="Churumbela">Churumbela</option>
                    <option value="Argollas Nupciales">Argollas Nupciales</option>
                    <option value="Dije Personalizado">Dije Personalizado</option>
                    <option value="Broqueles">Broqueles</option>
                    <option value="Mancuernillas">Mancuernillas</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Material</label>
                  <input type="text" className="glass-input" value={newOrderForm.material} onChange={e => setNewOrderForm({...newOrderForm, material: e.target.value})} placeholder="Ej. Oro Blanco 18K" required />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Total Estimado (MXN)</label>
                  <input type="number" className="glass-input" value={newOrderForm.total} onChange={e => setNewOrderForm({...newOrderForm, total: e.target.value})} placeholder="Ej. 28500" />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Estado</label>
                  <select className="glass-input" value={newOrderForm.status} onChange={e => setNewOrderForm({...newOrderForm, status: e.target.value})}>
                    <option value="pending">Pendiente</option>
                    <option value="processing">En Producción</option>
                    <option value="completed">Completado</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Especificaciones / Grabado</label>
                  <input type="text" className="glass-input" value={newOrderForm.mensaje} onChange={e => setNewOrderForm({...newOrderForm, mensaje: e.target.value})} placeholder="Detalles de gema, talla o grabado" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowOrderModal(false)} className="btn-secondary" style={{ padding: '10px 20px', border: 'none' }}>Cancelar</button>
                <button type="submit" className="btn-premium filled small" style={{ padding: '10px 25px' }}>Guardar Pedido</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CERTIFICATE MODAL */}
      {showCertModal && (
        <div className="modal-overlay" style={{ overflowY: 'auto', padding: '20px 0' }}>
          <div className="modal-content-glass" style={{ maxWidth: '600px', margin: 'auto' }}>
            <h3 style={{marginBottom: '5px'}}>Certificado de Joyería</h3>
            <p style={{marginBottom: '20px', color: '#666', fontSize: '0.9rem'}}>Ingrese las características exactas para la tarjeta de autenticidad.</p>
            
            <form onSubmit={handleCertGenerate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {selectedOrder === null && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Folio del Pedido</label>
                    <input type="text" list="admin-order-folios" className="glass-input" value={certData.orderId} onChange={e => setCertData({...certData, orderId: e.target.value})} placeholder="Ej. JT-2026-001" required />
                    <datalist id="admin-order-folios">
                      {orders.map(o => <option key={o.id} value={o.id} />)}
                    </datalist>
                  </div>
                )}
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Modelo</label>
                  <input type="text" className="glass-input" value={certData.modelo} onChange={e => setCertData({...certData, modelo: e.target.value})} placeholder="Ej. Anillo Topacio" required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Material</label>
                  <input type="text" className="glass-input" value={certData.material} onChange={e => setCertData({...certData, material: e.target.value})} placeholder="Ej. Oro de 18K" required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Peso Total (grms)</label>
                  <input type="number" step="0.001" className="glass-input" value={certData.weight} onChange={e => setCertData({...certData, weight: e.target.value})} placeholder="Ej. 0.906" required />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Piedra Natural</label>
                  <input type="text" className="glass-input" value={certData.piedraNatural} onChange={e => setCertData({...certData, piedraNatural: e.target.value})} placeholder="Ej. Topacio / Zafiro" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Carat (CT)</label>
                  <input type="text" className="glass-input" value={certData.carat} onChange={e => setCertData({...certData, carat: e.target.value})} placeholder="Ej. 6.77" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Corte</label>
                  <input type="text" className="glass-input" value={certData.corte} onChange={e => setCertData({...certData, corte: e.target.value})} placeholder="Ej. CABUCHON" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Color</label>
                  <input type="text" className="glass-input" value={certData.color} onChange={e => setCertData({...certData, color: e.target.value})} placeholder="Ej. Azul Profundo" />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>Pureza</label>
                  <input type="text" className="glass-input" value={certData.pureza} onChange={e => setCertData({...certData, pureza: e.target.value})} placeholder="Ej. VS1" />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '500', color: '#555' }}>URL de Imagen de la Joya</label>
                  <input type="url" className="glass-input" value={certData.imagenJoyaUrl} onChange={e => setCertData({...certData, imagenJoyaUrl: e.target.value})} placeholder="https://ejemplo.com/anillo.png" />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowCertModal(false)} className="btn-secondary" style={{padding: '10px 20px', border: 'none'}}>Cancelar</button>
                <button type="submit" className="btn-premium filled small" style={{padding: '10px 25px'}}>Generar PDF</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
