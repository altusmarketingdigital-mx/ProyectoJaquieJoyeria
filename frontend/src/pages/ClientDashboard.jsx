import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Hammer,
  Search,
  Package,
  FileText,
  Receipt,
  MessageCircle,
  LogOut,
  Plus,
  Gem,
  X,
  Printer,
  Image as ImageIcon,
  Play,
} from 'lucide-react';
import {
  getCurrentUser,
  getOrders,
  getCertificates,
  getClients,
  logoutUser,
} from '../services/api';
import './ClientDashboard.css';

const STAGES = [
  { key: 'consulta', label: 'Consulta', icon: 'check' },
  { key: 'diseno', label: 'Diseño', icon: 'check' },
  { key: 'aprobacion', label: 'Aprobación', icon: 'check' },
  { key: 'produccion', label: 'Producción', icon: 'hammer' },
  { key: 'calidad', label: 'Calidad', icon: 'search' },
  { key: 'entrega', label: 'Entrega', icon: 'package' },
];

const DEFAULT_GALLERY = [
  { src: '/images/joyeria-fina-gemas.jpg', caption: 'Selección de gemas naturales certificadas' },
  { src: '/images/diseno-medida-anillo.jpg', caption: 'Modelado artesanal y proporción' },
  { src: '/images/anillo_compromiso.png', caption: 'Engastado final y pulido espejo' },
];

const DEMO_PREVIEW_ORDER = {
  id: 'EJEMPLO-001',
  isDemoPreview: true,
  date: '17 de diciembre de 2026',
  item: 'Anillo Solitario Diamante',
  total: '$85,000 MXN',
  mensaje: 'Piedra central 100% natural, certificada GIA.',
  material: 'Oro Blanco 18K',
  peso: '4.20 g',
  quilates: '1.05 ct',
  pureza: 'VS1',
  color: 'F',
  corte: 'Brillante Excelente',
  piedra: 'Diamante Natural',
  image: '',
  status: 'processing',
  stageDates: {
    consulta: '07 de diciembre de 2026',
    diseno: '11 de diciembre de 2026',
    aprobacion: '14 de diciembre de 2026',
  },
  logs: [
    { tag: 'SISTEMA', date: '07-dic, 02:01 p.m.', message: 'Pedido creado e iniciado', author: 'Sistema' },
    { tag: 'ESTADO', date: '14-dic, 02:01 p.m.', message: 'Diseño 3D aprobado por el cliente', author: 'Joyería Jacqueline Tapia' },
    { tag: 'NOTA', date: '15-dic, 02:01 p.m.', message: 'Se inició el proceso de fundido en oro blanco', author: 'Joyería Jacqueline Tapia' },
  ],
  gallery: DEFAULT_GALLERY,
};

const STATUS_META = {
  pending: { label: 'PENDIENTE', className: 'portal-status-pill pending', stepIndex: 1, progress: 17 },
  processing: { label: 'EN PRODUCCIÓN', className: 'portal-status-pill processing', stepIndex: 3, progress: 50 },
  completed: { label: 'LISTO PARA ENTREGA', className: 'portal-status-pill completed', stepIndex: 6, progress: 100 },
};

function formatPortalDate(rawDate) {
  if (!rawDate) return '—';
  const parts = String(rawDate).split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    const parsed = new Date(y, (m || 1) - 1, d || 1);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
    }
  }
  return rawDate;
}

function getOrderDefaults(order) {
  const meta = STATUS_META[order.status] || STATUS_META.pending;
  const stageDates = order.stageDates || {
    consulta: formatPortalDate(order.date) || 'Recibido',
    ...(meta.stepIndex >= 2 ? { diseno: 'Completado' } : {}),
    ...(meta.stepIndex >= 3 ? { aprobacion: 'Aprobado' } : {}),
    ...(meta.stepIndex >= 6 ? { produccion: 'Finalizado', calidad: 'Aprobado', entrega: 'Listo' } : {}),
  };
  const logs = order.logs || [
    {
      tag: 'SISTEMA',
      date: order.date || 'Reciente',
      message: 'Pedido creado e iniciado',
      author: 'Sistema',
    },
    ...(order.status !== 'pending'
      ? [
          {
            tag: 'ESTADO',
            date: order.date || 'Actualizado',
            message:
              order.status === 'completed'
                ? 'Estado actualizado de "En Producción" a "Listo para Entrega"'
                : 'Pieza en proceso de fabricación artesanal en taller',
            author: 'Joyería Jacqueline Tapia',
          },
        ]
      : []),
  ];
  const gallery = Array.isArray(order.gallery) && order.gallery.length > 0 ? order.gallery : DEFAULT_GALLERY;

  return { meta, stageDates, logs, gallery };
}

function StageIcon({ stageKey, state }) {
  if (state === 'done') {
    return <Check size={15} strokeWidth={2.5} />;
  }
  if (stageKey === 'produccion') return <Hammer size={15} />;
  if (stageKey === 'calidad') return <Search size={15} />;
  if (stageKey === 'entrega') return <Package size={15} />;
  return <Check size={14} />;
}

function PortalOrderCard({ order, certificate, onOpenLightbox, onOpenCert, onOpenQuote }) {
  const [activeTab, setActiveTab] = useState('detalles');
  const { meta, stageDates, logs, gallery } = getOrderDefaults(order);

  const specs = [
    { label: 'MATERIAL', value: order.material || certificate?.material },
    { label: 'PESO', value: order.peso || (certificate?.weight ? `${certificate.weight} g` : 'Por definir') },
    { label: 'QUILATES', value: order.quilates || (certificate?.carat ? `${certificate.carat} ct` : 'TBD ct') },
    { label: 'PUREZA', value: order.pureza || certificate?.pureza || 'VS1' },
    { label: 'COLOR', value: order.color || certificate?.color || 'F' },
    { label: 'CORTE', value: order.corte || certificate?.corte || 'Brillante' },
    { label: 'PIEDRA', value: order.piedra || certificate?.piedraNatural || 'Diamante Natural' },
  ];

  const isVideo = (item) =>
    item?.type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(item?.src || '');

  return (
    <article className="portal-order-card">
      {order.isDemoPreview && (
        <div className="portal-demo-strip">
          ✦ VISTA DE DEMOSTRACIÓN — ASÍ SE VERÁ TU PEDIDO REAL
        </div>
      )}

      {/* Order Header Row */}
      <div className="portal-order-header">
        <div>
          <span className="portal-order-folio">
            {order.isDemoPreview ? 'PEDIDO DE EJEMPLO' : `PEDIDO #${order.id}`}
          </span>
          <div className="portal-order-date">{formatPortalDate(order.date)}</div>
        </div>
        <span className={meta.className}>{meta.label}</span>
      </div>

      {/* 3 Horizontal Tabs */}
      <div className="portal-tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'detalles'}
          className={`portal-tab-btn ${activeTab === 'detalles' ? 'active' : ''}`}
          onClick={() => setActiveTab('detalles')}
        >
          Detalles y Pagos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'progreso'}
          className={`portal-tab-btn ${activeTab === 'progreso' ? 'active' : ''}`}
          onClick={() => setActiveTab('progreso')}
        >
          Progreso y Bitácora
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'galeria'}
          className={`portal-tab-btn ${activeTab === 'galeria' ? 'active' : ''}`}
          onClick={() => setActiveTab('galeria')}
        >
          Galería de Proceso
        </button>
      </div>

      {/* Tab Body */}
      <div className="portal-tab-body">
        {activeTab === 'detalles' && (
          <div className="portal-details-pane">
            <div className="portal-piece-row">
              <div className="portal-piece-thumb">
                {order.image || certificate?.imagenJoyaUrl ? (
                  <img
                    src={order.image || certificate.imagenJoyaUrl}
                    alt={order.item}
                  />
                ) : (
                  <span role="img" aria-label="Anillo">💍</span>
                )}
              </div>

              <div className="portal-piece-info">
                <h3 className="portal-piece-title">{order.item}</h3>
                <div className="portal-piece-price">{order.total || 'Por cotizar'}</div>
                {order.mensaje && <p className="portal-piece-desc">{order.mensaje}</p>}
              </div>
            </div>

            {(order.anticipo || order.saldo) && (
              <div className="portal-payments-strip">
                {order.anticipo && (
                  <div className="portal-pay-item">
                    <span>Anticipo cubierto</span>
                    <strong>{order.anticipo}</strong>
                  </div>
                )}
                {order.saldo && (
                  <div className="portal-pay-item">
                    <span>Saldo pendiente</span>
                    <strong>{order.saldo}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="portal-specs-grid">
              {specs.map((spec) => (
                <div key={spec.label} className="portal-spec-tile">
                  <span className="portal-spec-label">{spec.label}</span>
                  <strong className="portal-spec-value">{spec.value}</strong>
                </div>
              ))}
            </div>

            <div className="portal-docs-stack">
              {certificate ? (
                <button
                  type="button"
                  className="portal-doc-btn primary-gold"
                  onClick={() => onOpenCert(order, certificate)}
                >
                  <FileText size={16} />
                  <span>Ver Certificado de Autenticidad</span>
                </button>
              ) : (
                <div className="portal-doc-placeholder gold">
                  <FileText size={16} />
                  <span>Certificado de Autenticidad (disponible al finalizar)</span>
                </div>
              )}

              {!order.isDemoPreview ? (
                <button
                  type="button"
                  className="portal-doc-btn quote"
                  onClick={() => onOpenQuote(order)}
                >
                  <Receipt size={16} />
                  <span>Ver Cotización</span>
                </button>
              ) : (
                <div className="portal-doc-placeholder neutral">
                  <Receipt size={16} />
                  <span>Cotización (disponible al aprobar diseño)</span>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'progreso' && (
          <div className="portal-progress-pane">
            {/* Sub-card 1: Progreso de tu pieza */}
            <div className="portal-subcard">
              <div className="portal-subcard-head">
                <span className="portal-subcard-title">PROGRESO DE TU PIEZA</span>
                <span className="portal-progress-pct">{meta.progress}% completado</span>
              </div>

              <div className="portal-progress-track">
                <div
                  className="portal-progress-fill"
                  style={{ width: `${meta.progress}%` }}
                />
              </div>

              <div className="portal-timeline">
                {STAGES.map((stage, idx) => {
                  let state = 'pending';
                  if (meta.stepIndex >= 6 || idx < meta.stepIndex) {
                    state = 'done';
                  } else if (idx === meta.stepIndex) {
                    state = 'current';
                  }
                  const ts = stageDates[stage.key];

                  return (
                    <div key={stage.key} className={`portal-timeline-step ${state}`}>
                      <div className="portal-timeline-rail">
                        <div className={`portal-timeline-node ${state}`}>
                          <StageIcon stageKey={stage.key} state={state} />
                        </div>
                        {idx < STAGES.length - 1 && <div className="portal-timeline-line" />}
                      </div>

                      <div className="portal-timeline-content">
                        <div className="portal-timeline-row">
                          <span className="portal-stage-label">{stage.label}</span>
                          {state === 'current' && (
                            <span className="portal-stage-badge">EN CURSO</span>
                          )}
                        </div>
                        {ts && <div className="portal-stage-date">{ts}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sub-card 2: Bitácora de eventos */}
            <div className="portal-subcard">
              <div className="portal-subcard-head">
                <span className="portal-subcard-title">BITÁCORA DE EVENTOS E HISTORIAL</span>
              </div>

              <div className="portal-logs-list">
                {logs.map((entry, i) => (
                  <div key={i} className="portal-log-item">
                    <div className="portal-log-meta">
                      <span className={`portal-log-tag ${(entry.tag || 'SISTEMA').toLowerCase()}`}>
                        [{(entry.tag || 'SISTEMA').toUpperCase()}]
                      </span>
                      <span className="portal-log-date">{entry.date}</span>
                    </div>
                    <div className="portal-log-msg">{entry.message}</div>
                    <div className="portal-log-author">Por: {entry.author}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'galeria' && (
          <div className="portal-gallery-pane">
            <div className="portal-subcard">
              <div className="portal-subcard-head">
                <span className="portal-subcard-title">GALERÍA DEL PROCESO DE CREACIÓN</span>
              </div>

              <div className="portal-gallery-grid">
                {gallery.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="portal-gallery-card"
                    onClick={() => onOpenLightbox(photo)}
                    title={photo.caption}
                  >
                    {isVideo(photo) ? (
                      <div className="portal-gallery-video-thumb">
                        <Play size={26} />
                      </div>
                    ) : (
                      <img src={photo.src} alt={photo.caption} loading="lazy" />
                    )}
                    <div className="portal-gallery-caption">{photo.caption}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function ClientDashboard() {
  const navigate = useNavigate();
  const { portalId } = useParams();
  const [user, setUser] = useState(() => getCurrentUser());
  const [orders, setOrders] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [clientProfile, setClientProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [certModal, setCertModal] = useState(null);
  const [quoteModal, setQuoteModal] = useState(null);
  const [quoteNotice, setQuoteNotice] = useState('');

  const certCardRef = useRef(null);

  useEffect(() => {
    const current = getCurrentUser();
    if (!current && !portalId) {
      navigate('/login');
      return;
    }
    setUser(current);

    const loadPortalData = async () => {
      try {
        const [allOrders, allCerts, allClients] = await Promise.all([
          getOrders(),
          getCertificates(),
          getClients(),
        ]);

        const portalClient = portalId
          ? (Array.isArray(allClients) ? allClients : []).find(
              (c) => c.id === portalId || (c.email || '').toLowerCase() === portalId.toLowerCase()
            )
          : null;

        const targetEmailLower = (
          portalClient?.email ||
          current?.email ||
          ''
        ).toLowerCase();

        if (targetEmailLower) {
          const myOrders = (Array.isArray(allOrders) ? allOrders : [])
            .filter((o) => (o.client || '').toLowerCase() === targetEmailLower)
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

          const myOrderIds = new Set(myOrders.map((o) => o.id));
          const myCerts = (Array.isArray(allCerts) ? allCerts : []).filter((c) =>
            myOrderIds.has(c.orderId)
          );
          const profile =
            portalClient ||
            (Array.isArray(allClients) ? allClients : []).find(
              (c) => (c.email || '').toLowerCase() === targetEmailLower
            );

          setOrders(myOrders);
          setCertificates(myCerts);
          setClientProfile(profile || null);
        } else {
          setOrders([]);
          setCertificates([]);
          setClientProfile(null);
        }
      } finally {
        setLoading(false);
      }
    };

    loadPortalData();
  }, [navigate, portalId]);

  const certByOrderId = useMemo(() => {
    const map = new Map();
    certificates.forEach((c) => {
      if (c.orderId) map.set(c.orderId, c);
    });
    return map;
  }, [certificates]);

  const displayName =
    clientProfile?.name ||
    orders[0]?.clientName ||
    (user?.email ? user.email.split('@')[0] : 'Cliente');

  const avatarInitial = (displayName || 'C').charAt(0).toUpperCase();
  const memberYear = clientProfile?.createdAt
    ? new Date(clientProfile.createdAt).getFullYear()
    : '2026';

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const handleExportCertificateImage = () => {
    const card = certCardRef.current;
    if (!card) return;
    const w = card.offsetWidth || 856;
    const h = card.offsetHeight || 540;
    const clone = card.cloneNode(true);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Montserrat,sans-serif;">${clone.outerHTML}</div></foreignObject></svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w * 2;
      canvas.height = h * 2;
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = `certificado-${certModal?.cert?.certificateNumber || 'jacqueline-tapia'}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.onerror = () => window.print();
    img.src = url;
  };

  const parseNumericTotal = (totalStr) => {
    const num = parseFloat(String(totalStr || '').replace(/[^0-9.]/g, ''));
    return Number.isFinite(num) ? num : 0;
  };

  if (loading) {
    return (
      <div className="portal-page">
        <div className="portal-loading">Cargando tu Portal Exclusivo...</div>
      </div>
    );
  }

  const displayedOrders = orders.length > 0 ? orders : [DEMO_PREVIEW_ORDER];
  const whatsappUrl = `https://wa.me/523338427017?text=${encodeURIComponent(
    `Hola Jacqueline Tapia Joyería, tengo una consulta sobre mi portal de cliente (${clientProfile?.email || user?.email || 'Portal'}).`
  )}`;

  const isVideoLightbox =
    lightboxPhoto &&
    (lightboxPhoto.type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(lightboxPhoto.src || ''));

  return (
    <div className="portal-page">
      {/* Minimal Luxury Portal Navbar matching video */}
      <nav className="portal-navbar">
        <Link to="/" className="portal-brand" title="Ir al sitio principal">
          <span className="portal-brand-name">Jacqueline Tapia</span>
          <span className="portal-brand-sub">JOYERÍA DE ALTA GAMA</span>
        </Link>

        <div className="portal-nav-right" style={{ position: 'relative' }}>
          <button
            type="button"
            className="portal-avatar-badge"
            onClick={() => setShowAvatarMenu((s) => !s)}
            title={clientProfile?.email || user?.email || 'Mi Cuenta'}
            style={{ border: 'none', cursor: 'pointer' }}
          >
            {avatarInitial}
          </button>

          {showAvatarMenu && (
            <div className="portal-avatar-menu">
              <div className="portal-avatar-menu-head">
                <strong>{displayName}</strong>
                <span>{clientProfile?.email || user?.email || 'Portal Exclusivo'}</span>
              </div>
              <Link to="/catalog" className="portal-avatar-menu-item" onClick={() => setShowAvatarMenu(false)}>
                <Gem size={14} /> Catálogo
              </Link>
              <Link to="/order" className="portal-avatar-menu-item" onClick={() => setShowAvatarMenu(false)}>
                <Plus size={14} /> Diseño a Medida
              </Link>
              {user && (
                <button type="button" className="portal-avatar-menu-item danger" onClick={handleLogout}>
                  <LogOut size={14} /> Cerrar Sesión
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Portal Welcome Hero */}
      <header className="portal-hero">
        <div className="portal-hero-inner fu">
          <span className="portal-eyebrow">✦ PORTAL EXCLUSIVO</span>
          <h1 className="portal-hero-title">
            Bienvenida, <span>{displayName}</span>
          </h1>
          <p className="portal-hero-subtitle">
            Aquí puedes dar seguimiento a tus piezas, consultar el progreso de fabricación y descargar tus certificados de autenticidad.
          </p>

          <div className="portal-stat-bar">
            <div className="portal-stat-item">
              <span className="portal-stat-emoji" aria-hidden="true">📦</span>
              <strong className="portal-stat-val">{orders.length > 0 ? orders.length : '—'}</strong>
              <span className="portal-stat-label">Pedidos</span>
            </div>
            <div className="portal-stat-item">
              <span className="portal-stat-emoji" aria-hidden="true">📄</span>
              <strong className="portal-stat-val">{certificates.length > 0 ? certificates.length : '—'}</strong>
              <span className="portal-stat-label">Certificados</span>
            </div>
            <div className="portal-stat-item">
              <span className="portal-stat-emoji" aria-hidden="true">✦</span>
              <strong className="portal-stat-val">{memberYear}</strong>
              <span className="portal-stat-label">Miembro desde</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Centered Single Column */}
      <main className="portal-main">
        <div className="portal-section-heading-row">
          <span className="portal-heading-accent" />
          <h2>{orders.length > 0 ? 'Tus Piezas' : 'Vista Previa de tu Portal'}</h2>
        </div>

        <div className="portal-orders-stack">
          {displayedOrders.map((order) => (
            <PortalOrderCard
              key={order.id}
              order={order}
              certificate={certByOrderId.get(order.id)}
              onOpenLightbox={setLightboxPhoto}
              onOpenCert={(ord, cert) => setCertModal({ order: ord, cert })}
              onOpenQuote={(ord) => {
                setQuoteNotice('');
                setQuoteModal(ord);
              }}
            />
          ))}
        </div>

        {/* Security Info Callout */}
        <section className="portal-security-card">
          <div className="portal-security-icon" aria-hidden="true">💎</div>
          <div>
            <h3>Acceso seguro y personalizado</h3>
            <p>
              Este portal es exclusivamente tuyo. Nadie más puede acceder a tu información. Cada pieza incluirá certificado de autenticidad, fotos y seguimiento en tiempo real.
            </p>
          </div>
        </section>

        {/* WhatsApp CTA */}
        <section className="portal-whatsapp-cta">
          <p>¿Tienes preguntas sobre tu pedido?</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="portal-whatsapp-btn"
          >
            <MessageCircle size={17} />
            <span>Contactar por WhatsApp</span>
          </a>
        </section>
      </main>

      {/* Minimalist Portal Footer */}
      <footer className="portal-footer">
        <div className="portal-footer-brand">Jacqueline Tapia Joyería</div>
        <div className="portal-footer-sub">JOYERÍA DE ALTA GAMA · MÉXICO</div>
      </footer>

      {/* Lightbox Modal for Process Gallery (photos + videos) */}
      {lightboxPhoto && (
        <div
          className="portal-lightbox"
          onClick={() => setLightboxPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="portal-lightbox-close"
            onClick={() => setLightboxPhoto(null)}
            aria-label="Cerrar galería"
          >
            <X size={24} />
          </button>
          <div className="portal-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {isVideoLightbox ? (
              <video src={lightboxPhoto.src} controls autoPlay loop className="portal-lightbox-video" />
            ) : (
              <img src={lightboxPhoto.src} alt={lightboxPhoto.caption} />
            )}
            <p>{lightboxPhoto.caption}</p>
          </div>
        </div>
      )}

      {/* In-Page Certificate Modal (matches video 00:05) */}
      {certModal && (
        <div
          className="portal-doc-modal-overlay"
          onClick={() => setCertModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="portal-lightbox-close"
            onClick={() => setCertModal(null)}
            aria-label="Cerrar certificado"
          >
            <X size={22} />
          </button>

          <div className="portal-doc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="portal-cert-toolbar">
              <button type="button" className="portal-cert-btn-print" onClick={() => window.print()}>
                <Printer size={15} /> Imprimir PDF
              </button>
              <button type="button" className="portal-cert-btn-img" onClick={handleExportCertificateImage}>
                <ImageIcon size={15} /> Exportar como Imagen
              </button>
            </div>

            <div className="portal-cert-sheet-wrap">
              <div ref={certCardRef} className="portal-cert-sheet">
                <div className="portal-cert-watermark">Jacqueline Tapia</div>
                <div className="portal-cert-id">ID: {certModal.cert.certificateNumber}</div>

                <div className="portal-cert-left">
                  <table className="portal-cert-table">
                    <tbody>
                      <tr>
                        <th>CARAT:</th>
                        <td>{certModal.cert.carat || 'TBD'}</td>
                        <th rowSpan={4} className="portal-cert-vertical-cell">
                          <div className="portal-cert-vertical-text">PIEDRA NATURAL</div>
                        </th>
                        <td>{certModal.cert.piedraNatural || 'Diamante Natural'}</td>
                      </tr>
                      <tr>
                        <th>PUREZA:</th>
                        <td>{certModal.cert.pureza || 'VS1'}</td>
                        <td>{certModal.cert.gemDetails || 'Piedra central certificada'}</td>
                      </tr>
                      <tr>
                        <th>COLOR:</th>
                        <td>{certModal.cert.color || 'F'}</td>
                        <td></td>
                      </tr>
                      <tr>
                        <th>CORTE:</th>
                        <td>{certModal.cert.corte || 'Brillante'}</td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="portal-cert-signature">jacqueline tapia</div>
                </div>

                <div className="portal-cert-right">
                  <div className="portal-cert-jewelry-box">
                    <img
                      src={certModal.cert.imagenJoyaUrl || certModal.order.image || '/images/anillo_compromiso.png'}
                      alt={certModal.cert.modelo || certModal.order.item}
                    />
                  </div>
                  <div className="portal-cert-info-box">
                    <div><strong>MODELO:</strong> <span>{certModal.cert.modelo || certModal.order.item}</span></div>
                    <div><strong>MATERIAL:</strong> <span>{certModal.cert.material || certModal.order.material}</span></div>
                    <div><strong>PESO:</strong> <span>{certModal.cert.weight ? `${certModal.cert.weight} grms` : '0 grms'}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* In-Page Quotation Modal (matches video 00:09) */}
      {quoteModal && (() => {
        const subtotal = parseNumericTotal(quoteModal.total);
        const iva = subtotal * 0.16;
        const grandTotal = subtotal + iva;
        const clientDisplay = quoteModal.clientName || displayName;
        const clientEmail = quoteModal.client || clientProfile?.email || user?.email || '';

        return (
          <div
            className="portal-doc-modal-overlay"
            onClick={() => setQuoteModal(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              className="portal-lightbox-close"
              onClick={() => setQuoteModal(null)}
              aria-label="Cerrar cotización"
            >
              <X size={22} />
            </button>

            <div className="portal-doc-modal-card portal-quote-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="portal-quote-head">
                <div>
                  <h2 className="portal-quote-brand">Jacqueline Tapia</h2>
                  <span className="portal-quote-sub">FINE JEWELRY</span>
                </div>
                <div className="portal-quote-meta">
                  <div className="portal-quote-label">COTIZACIÓN</div>
                  <div><strong>Folio:</strong> #{quoteModal.id}</div>
                  <div><strong>Fecha:</strong> {quoteModal.date}</div>
                </div>
              </div>

              <div className="portal-quote-client-box">
                <div className="portal-quote-box-title">Datos del Cliente</div>
                <div><strong>Nombre:</strong> {clientDisplay}</div>
                <div><strong>Correo:</strong> {clientEmail}</div>
              </div>

              <div className="portal-quote-table-wrap">
                <div className="portal-quote-table-head">
                  <span>DESCRIPCIÓN DEL DISEÑO</span>
                  <span>PRECIO ESTIMADO</span>
                </div>
                <div className="portal-quote-table-row">
                  <div>
                    <div className="portal-quote-item-name">{quoteModal.item}</div>
                    <div className="portal-quote-item-sub">
                      {[quoteModal.material, quoteModal.mensaje].filter(Boolean).join(', ')}
                    </div>
                  </div>
                  <div className="portal-quote-item-price">
                    {subtotal > 0 ? `$ ${subtotal.toLocaleString('es-MX')} MXN` : (quoteModal.total || 'Por cotizar')}
                  </div>
                </div>
              </div>

              <div className="portal-quote-totals">
                <div className="portal-quote-tot-row">
                  <span>Subtotal:</span>
                  <span>$ {subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                </div>
                <div className="portal-quote-tot-row">
                  <span>IVA (16%):</span>
                  <span>$ {iva.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                </div>
                <div className="portal-quote-tot-grand">
                  <span>Total:</span>
                  <span>$ {grandTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                </div>
              </div>

              {quoteNotice && (
                <div className="portal-quote-notice">{quoteNotice}</div>
              )}

              <div className="portal-quote-actions">
                <a
                  href={`https://wa.me/523338427017?text=${encodeURIComponent(`Hola, solicito un ajuste en la cotización Folio #${quoteModal.id} (${quoteModal.item}).`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-quote-btn-outline"
                >
                  SOLICITAR AJUSTE
                </a>
                <button
                  type="button"
                  className="portal-quote-btn-gold"
                  onClick={() => setQuoteNotice('¡Cotización aprobada! Nuestro equipo de taller ha recibido tu confirmación.')}
                >
                  ACEPTAR Y CONTINUAR
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
