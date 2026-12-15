import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Gem,
  ShoppingBag,
  Clock,
  CheckCircle2,
  FileText,
  Award,
  LogOut,
  Plus,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  getCurrentUser,
  getOrders,
  getCertificates,
  getClients,
  openCertificateDocument,
  logoutUser,
} from '../services/api';
import './ClientDashboard.css';

const STATUS_META = {
  pending: { label: 'Pendiente', className: 'client-badge pending' },
  processing: { label: 'En Producción', className: 'client-badge processing' },
  completed: { label: 'Completado', className: 'client-badge completed' },
};

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser());
  const [orders, setOrders] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [clientProfile, setClientProfile] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = getCurrentUser();
    if (!current) {
      navigate('/login');
      return;
    }
    setUser(current);

    const loadClientData = async () => {
      try {
        const [allOrders, allCerts, allClients] = await Promise.all([
          getOrders(),
          getCertificates(),
          getClients(),
        ]);

        const emailLower = (current.email || '').toLowerCase();
        const myOrders = (Array.isArray(allOrders) ? allOrders : []).filter(
          (o) => (o.client || '').toLowerCase() === emailLower
        );
        const myOrderIds = new Set(myOrders.map((o) => o.id));
        const myCerts = (Array.isArray(allCerts) ? allCerts : []).filter((c) =>
          myOrderIds.has(c.orderId)
        );
        const profile = (Array.isArray(allClients) ? allClients : []).find(
          (c) => (c.email || '').toLowerCase() === emailLower
        );

        setOrders(myOrders);
        setCertificates(myCerts);
        setClientProfile(profile || null);
      } finally {
        setLoading(false);
      }
    };

    loadClientData();
  }, [navigate]);

  const certByOrderId = useMemo(() => {
    const map = new Map();
    certificates.forEach((c) => {
      if (c.orderId) map.set(c.orderId, c);
    });
    return map;
  }, [certificates]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const pendingOrActiveCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'processing'
  ).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  const displayName =
    clientProfile?.name ||
    orders[0]?.clientName ||
    (user?.email ? user.email.split('@')[0] : 'Cliente');

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="client-panel-page">
        <Navbar />
        <div className="client-loading">Cargando tu Panel de Cliente...</div>
      </div>
    );
  }

  return (
    <div className="client-panel-page fade-in">
      <Navbar />

      <main className="client-panel-main container">
        {/* Header */}
        <section className="client-hero-card">
          <div className="client-hero-info">
            <span className="client-eyebrow">MI CUENTA · PANEL DEL CLIENTE</span>
            <h1 className="client-welcome-title">Bienvenido(a), {displayName}</h1>
            <p className="client-welcome-email">
              Sesión iniciada como <strong>{user?.email}</strong>
            </p>
          </div>

          <div className="client-hero-actions">
            <Link to="/order" className="btn-premium filled small">
              <Plus size={15} style={{ marginRight: '6px' }} />
              Nuevo Diseño a Medida
            </Link>
            <Link to="/catalog" className="btn-premium small">
              <Gem size={15} style={{ marginRight: '6px' }} />
              Ver Catálogo
            </Link>
            <button type="button" className="client-logout-btn" onClick={handleLogout}>
              <LogOut size={15} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </section>

        {/* KPIs */}
        <section className="client-kpi-grid">
          <div className="client-kpi-card">
            <div className="client-kpi-top">
              <span>Mis Pedidos</span>
              <ShoppingBag size={18} />
            </div>
            <div className="client-kpi-value">{orders.length}</div>
            <p className="client-kpi-sub">Solicitudes registradas</p>
          </div>

          <div className="client-kpi-card">
            <div className="client-kpi-top">
              <span>En Proceso</span>
              <Clock size={18} />
            </div>
            <div className="client-kpi-value">{pendingOrActiveCount}</div>
            <p className="client-kpi-sub">Pendientes o en taller</p>
          </div>

          <div className="client-kpi-card">
            <div className="client-kpi-top">
              <span>Piezas Listas</span>
              <CheckCircle2 size={18} />
            </div>
            <div className="client-kpi-value">{completedCount}</div>
            <p className="client-kpi-sub">
              {certificates.length} certificado{certificates.length === 1 ? '' : 's'} emitido
              {certificates.length === 1 ? '' : 's'}
            </p>
          </div>
        </section>

        {/* Orders List */}
        <section className="client-orders-section">
          <div className="client-orders-header">
            <div>
              <h2>Mis Pedidos y Cotizaciones</h2>
              <p>Consulta el avance de tus piezas personalizadas, cotizaciones y certificados.</p>
            </div>

            <div className="client-filter-pills">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'pending', label: 'Pendientes' },
                { id: 'processing', label: 'En Producción' },
                { id: 'completed', label: 'Completados' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`client-filter-pill ${statusFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length > 0 ? (
            <div className="client-orders-list">
              {filteredOrders.map((order) => {
                const statusInfo = STATUS_META[order.status] || {
                  label: order.status,
                  className: 'client-badge',
                };
                const cert = certByOrderId.get(order.id);
                const waText = `Hola Jacqueline Tapia Joyería, consulto sobre mi pedido ${order.id} (${order.item}).`;

                return (
                  <article key={order.id} className="client-order-card">
                    <div className="client-order-head">
                      <div className="client-order-meta">
                        <span className="client-order-folio">#{order.id}</span>
                        <span className="client-order-date">Fecha: {order.date}</span>
                      </div>
                      <span className={statusInfo.className}>{statusInfo.label}</span>
                    </div>

                    <div className="client-order-body">
                      <div className="client-order-main-info">
                        <h3>{order.item}</h3>
                        <div className="client-order-specs">
                          <span>
                            <strong>Material:</strong> {order.material || 'Por definir'}
                          </span>
                          {order.talla && (
                            <span>
                              <strong>Talla:</strong> {order.talla}
                            </span>
                          )}
                        </div>
                        {order.mensaje && <p className="client-order-notes">{order.mensaje}</p>}
                      </div>

                      <div className="client-order-price-col">
                        <span className="client-price-label">Total Estimado</span>
                        <strong className="client-price-value">{order.total || 'Por cotizar'}</strong>
                      </div>
                    </div>

                    <div className="client-order-actions">
                      <Link
                        to={`/quotation/${order.id}`}
                        className="client-action-btn primary"
                      >
                        <FileText size={15} />
                        <span>Ver Cotización</span>
                      </Link>

                      {cert && (
                        <button
                          type="button"
                          className="client-action-btn gold"
                          onClick={() => openCertificateDocument(order.id, cert)}
                        >
                          <Award size={15} />
                          <span>Certificado ({cert.certificateNumber})</span>
                        </button>
                      )}

                      <a
                        href={`https://wa.me/523338427017?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="client-action-btn outline"
                      >
                        <MessageCircle size={15} />
                        <span>Atención WhatsApp</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="client-empty-card">
              <Sparkles size={32} className="client-empty-icon" />
              <h3>
                {orders.length === 0
                  ? 'Aún no tienes solicitudes registradas'
                  : 'No hay pedidos en este estado'}
              </h3>
              <p>
                {orders.length === 0
                  ? 'Inicia tu primera pieza personalizada para recibir asesoría y cotización a tu medida.'
                  : 'Selecciona otro filtro para revisar tus demás pedidos.'}
              </p>
              {orders.length === 0 && (
                <Link to="/order" className="btn-premium filled small" style={{ marginTop: '1rem' }}>
                  Solicitar Diseño a Medida
                </Link>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
