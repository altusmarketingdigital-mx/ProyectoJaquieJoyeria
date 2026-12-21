// Unified API service for Jacqueline Tapia Joyería
// Uses VITE_API_URL or local Express server on localhost when available,
// and seamlessly falls back to persistent localStorage storage in static production (Vercel).

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE = import.meta.env.VITE_API_URL || (isLocalhost ? 'http://localhost:4000' : '');

const STORAGE_KEYS = {
  USERS: 'jt_prod_users_v1',
  ORDERS: 'jt_prod_orders_v1',
  CERTIFICATES: 'jt_prod_certificates_v1',
  CATALOG: 'jt_prod_catalog_v1',
  SETTINGS: 'jt_prod_settings_v1',
};

const DEFAULT_USERS = [
  {
    id: 'usr-admin-1',
    email: 'demo@admin',
    password: 'password123',
    role: 'ADMIN',
    createdAt: '2026-06-15T10:00:00.000Z',
  },
  {
    id: 'usr-admin-2',
    email: 'demo@admin.com',
    password: 'password123',
    role: 'ADMIN',
    createdAt: '2026-06-15T10:05:00.000Z',
  },
  {
    id: 'usr-admin-3',
    email: 'admin@example.com',
    password: 'password123',
    role: 'ADMIN',
    createdAt: '2026-06-15T10:10:00.000Z',
  },
  {
    id: 'usr-admin-4',
    email: 'admin@admin',
    password: 'admin',
    role: 'ADMIN',
    createdAt: '2026-06-15T10:15:00.000Z',
  },
  {
    id: 'usr-admin-5',
    email: 'admin@admin.com',
    password: 'admin',
    role: 'ADMIN',
    createdAt: '2026-06-15T10:20:00.000Z',
  },
  {
    id: 'usr-client-demo',
    email: 'cliente@demo.com',
    password: 'password123',
    name: 'Sofía Hernández',
    phone: '33 3842 7017',
    role: 'CLIENT',
    createdAt: '2026-06-18T12:00:00.000Z',
  },
  {
    id: 'usr-client-1',
    email: 'client@example.com',
    password: 'password123',
    name: 'Carlos Mendoza',
    phone: '33 1520 6300',
    role: 'CLIENT',
    createdAt: '2026-06-20T14:30:00.000Z',
  },
  {
    id: 'usr-client-2',
    email: 'ana.garcia@ejemplo.com',
    password: 'password123',
    name: 'Ana García',
    phone: '33 3842 7017',
    role: 'CLIENT',
    createdAt: '2026-06-22T16:15:00.000Z',
  },
];

const DEFAULT_ORDERS = [
  {
    id: 'JT-2026-001',
    date: '26/6/2026',
    client: 'ana.garcia@ejemplo.com',
    clientName: 'Ana García',
    phone: '33 3842 7017',
    item: 'Anillo de Compromiso · Solitario Diamante 18K',
    material: 'Oro Amarillo 18K',
    talla: '7',
    mensaje: 'Diamante central corte brillante (0.8 ct), montura clásica de 6 uñas.',
    total: '$33,640 MXN',
    status: 'completed',
    createdAt: '2026-06-26T12:00:00.000Z',
  },
  {
    id: 'JT-2026-002',
    date: '28/6/2026',
    client: 'client@example.com',
    clientName: 'Carlos Mendoza',
    phone: '33 1520 6300',
    item: 'Churumbela Completa · Oro Blanco 14K',
    material: 'Oro Blanco 14K',
    talla: '6.5',
    mensaje: 'Churumbela con diamantes naturales y grabado interior personalizado.',
    total: '$32,000 MXN',
    status: 'processing',
    createdAt: '2026-06-28T15:30:00.000Z',
  },
  {
    id: 'JT-2026-003',
    date: '30/6/2026',
    client: 'demo@admin',
    clientName: 'Sofía Martínez',
    phone: '33 2410 8890',
    item: 'Argollas Nupciales · Par Oro Rosa 14K',
    material: 'Oro Rosa 14K',
    talla: '6 / 9',
    mensaje: 'Acabado espejo con diamante incrustado en el interior.',
    total: '$42,500 MXN',
    status: 'pending',
    createdAt: '2026-06-30T11:20:00.000Z',
  },
  {
    id: 'JT-2026-004',
    date: '10/12/2026',
    client: 'cliente@demo.com',
    clientName: 'Sofía Hernández',
    phone: '33 3842 7017',
    item: 'Anillo de Compromiso · Diamante Oval 18K',
    material: 'Oro Blanco 18K',
    talla: '6.5',
    peso: '3.12 g',
    quilates: '0.90 ct',
    pureza: 'VS1',
    color: 'E',
    corte: 'Oval Brillante',
    piedra: 'Diamante Natural',
    image: '/images/anillos_coleccion/pablo.png',
    mensaje: 'Diamante natural corte oval (0.90 ct) certificado GIA, con halo oculto y grabado interior.',
    total: '$38,900 MXN',
    anticipo: '$19,450 MXN',
    saldo: '$0 MXN (Liquidado)',
    status: 'completed',
    stageDates: {
      consulta: '04 de diciembre de 2026',
      diseno: '06 de diciembre de 2026',
      aprobacion: '08 de diciembre de 2026',
      produccion: '10 de diciembre de 2026',
      calidad: '12 de diciembre de 2026',
      entrega: '14 de diciembre de 2026',
    },
    logs: [
      { tag: 'SISTEMA', date: '04-dic, 10:15 a.m.', message: 'Pedido creado e iniciado', author: 'Sistema' },
      { tag: 'ESTADO', date: '08-dic, 04:20 p.m.', message: 'Diseño 3D y diamante GIA aprobados por el cliente', author: 'Joyería Jacqueline Tapia' },
      { tag: 'NOTA', date: '12-dic, 01:10 p.m.', message: 'Control de calidad y certificado de autenticidad emitidos', author: 'Joyería Jacqueline Tapia' },
    ],
    gallery: [
      { src: '/images/joyeria-fina-gemas.jpg', caption: 'Selección de diamante natural GIA para la montura' },
      { src: '/images/diseno-medida-anillo.jpg', caption: 'Modelado de proporción y ajuste sobre mano' },
      { src: '/images/anillos_coleccion/pablo.png', caption: 'Engastado final y pulido espejo en oro blanco 18K' },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'JT-2026-005',
    date: '14/12/2026',
    client: 'cliente@demo.com',
    clientName: 'Sofía Hernández',
    phone: '33 3842 7017',
    item: 'Churumbela Media · Zafiro Azul y Diamantes',
    material: 'Oro Rosa 14K',
    talla: '6.5',
    peso: '2.85 g',
    quilates: '0.65 ct',
    pureza: 'VS1 / AAA',
    color: 'Azul Real / F',
    corte: 'Brillante Redondo',
    piedra: 'Zafiro Natural y Diamantes',
    image: '/images/churumbelas/media_aurora.png',
    mensaje: 'Alternado de zafiros azules naturales y diamantes en bisel.',
    total: '$24,500 MXN',
    anticipo: '$12,250 MXN',
    saldo: '$12,250 MXN',
    status: 'processing',
    stageDates: {
      consulta: '07 de diciembre de 2026',
      diseno: '11 de diciembre de 2026',
      aprobacion: '14 de diciembre de 2026',
    },
    logs: [
      { tag: 'SISTEMA', date: '07-dic, 02:01 p.m.', message: 'Pedido creado e iniciado', author: 'Sistema' },
      { tag: 'ESTADO', date: '14-dic, 02:01 p.m.', message: 'Diseño 3D aprobado por el cliente', author: 'Joyería Jacqueline Tapia' },
      { tag: 'NOTA', date: '15-dic, 02:01 p.m.', message: 'Se inició el proceso de fundido en oro rosa 14K', author: 'Joyería Jacqueline Tapia' },
    ],
    gallery: [
      { src: '/images/joyeria-fina-gemas.jpg', caption: 'Selección de zafiros azules naturales y diamantes laterales' },
      { src: '/images/churumbelas/media_aurora.png', caption: 'Referencia de engaste y armonía en bisel' },
      { src: '/images/diseno-medida-anillo.jpg', caption: 'Validación de grosor y proporción en taller' },
    ],
    createdAt: '2026-12-14T16:30:00.000Z',
  },
];

const DEFAULT_CERTIFICATES = [
  {
    id: 'cert-1',
    certificateNumber: 'JT-CERT-2026-001',
    orderId: 'JT-2026-001',
    createdAt: '2026-06-26T18:00:00.000Z',
    modelo: 'Anillo Solitario Diamante',
    material: 'Oro Amarillo 18K',
    weight: '3.450',
    carat: '0.80',
    pureza: 'VVS1',
    color: 'F (Incoloro)',
    corte: 'Brillante Redondo',
    piedraNatural: 'Diamante Natural',
    imagenJoyaUrl: '/images/anillo_compromiso.png',
    gemDetails: 'Certificación GIA · Montura 6 uñas',
  },
  {
    id: 'cert-2',
    certificateNumber: 'JT-CERT-2026-002',
    orderId: 'JT-2026-004',
    createdAt: '2026-12-12T12:00:00.000Z',
    modelo: 'Anillo Compromiso Oval',
    material: 'Oro Blanco 18K',
    weight: '3.120',
    carat: '0.90',
    pureza: 'VS1',
    color: 'E (Incoloro)',
    corte: 'Oval Brillante',
    piedraNatural: 'Diamante Natural',
    imagenJoyaUrl: '/images/anillos_coleccion/pablo.png',
    gemDetails: 'Halo oculto en oro blanco 18K',
  },
];

const DEFAULT_CATALOG = [
  {
    id: 'cat-1',
    name: 'Eternity | Paco',
    category: 'Anillo',
    material: 'Oro Blanco 14K',
    gemstone: 'Diamantes Naturales',
    priceBase: 32000,
    imageUrl: '/images/churumbela.png',
  },
  {
    id: 'cat-2',
    name: 'Dije | Marta',
    category: 'Collar',
    material: 'Oro Amarillo 14K',
    gemstone: 'Esmeralda Natural',
    priceBase: 18900,
    imageUrl: '/images/dijes.png',
  },
  {
    id: 'cat-3',
    name: 'Broquel | Mariajo',
    category: 'Aretes',
    material: 'Oro Amarillo 14K',
    gemstone: 'Diamante',
    priceBase: 14200,
    imageUrl: '/images/broqueles.png',
  },
  {
    id: 'cat-4',
    name: 'Conjunto Argollas | Monse',
    category: 'Anillo',
    material: 'Oro Rosa 14K',
    gemstone: 'Diamantes Pavé',
    priceBase: 42500,
    imageUrl: '/images/argollas.png',
  },
];

function ensureDemoClientSeeded() {
  try {
    if (localStorage.getItem('jt_demo_client_seeded_v4')) return;
    const rawUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    if (rawUsers) {
      const users = JSON.parse(rawUsers);
      if (Array.isArray(users)) {
        ['cliente@demo.com', 'admin@admin', 'admin@admin.com'].forEach((demoEmail) => {
          if (!users.some((u) => (u.email || '').toLowerCase() === demoEmail)) {
            const demoUser = DEFAULT_USERS.find((u) => u.email === demoEmail);
            if (demoUser) users.push(demoUser);
          }
        });
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      }
    }
    const rawOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (rawOrders) {
      const orders = JSON.parse(rawOrders);
      if (Array.isArray(orders)) {
        DEFAULT_ORDERS.filter((o) => o.client === 'cliente@demo.com').forEach((demoOrd) => {
          const existingIdx = orders.findIndex((o) => o.id === demoOrd.id);
          if (existingIdx >= 0) {
            orders[existingIdx] = { ...demoOrd, ...orders[existingIdx], gallery: demoOrd.gallery, logs: orders[existingIdx].logs || demoOrd.logs, stageDates: orders[existingIdx].stageDates || demoOrd.stageDates, peso: orders[existingIdx].peso || demoOrd.peso, quilates: orders[existingIdx].quilates || demoOrd.quilates, pureza: orders[existingIdx].pureza || demoOrd.pureza, color: orders[existingIdx].color || demoOrd.color, corte: orders[existingIdx].corte || demoOrd.corte, piedra: orders[existingIdx].piedra || demoOrd.piedra, image: orders[existingIdx].image || demoOrd.image, anticipo: orders[existingIdx].anticipo || demoOrd.anticipo, saldo: orders[existingIdx].saldo || demoOrd.saldo };
          } else {
            orders.push(demoOrd);
          }
        });
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      }
    }
    const rawCerts = localStorage.getItem(STORAGE_KEYS.CERTIFICATES);
    if (rawCerts) {
      const certs = JSON.parse(rawCerts);
      if (Array.isArray(certs)) {
        DEFAULT_CERTIFICATES.filter((c) => c.orderId === 'JT-2026-004').forEach((demoCert) => {
          if (!certs.some((c) => c.orderId === demoCert.orderId)) certs.push(demoCert);
        });
        localStorage.setItem(STORAGE_KEYS.CERTIFICATES, JSON.stringify(certs));
      }
    }
    localStorage.setItem('jt_demo_client_seeded_v4', '1');
  } catch (e) {
    // ignore storage errors
  }
}

function readStore(key, fallback) {
  ensureDemoClientSeeded();
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // ignore storage errors
  }
  try {
    localStorage.setItem(key, JSON.stringify(fallback));
  } catch (e) {
    // ignore storage errors
  }
  return [...fallback];
}

export function getCurrentUser() {
  try {
    const token = localStorage.getItem('jwt');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('jwt');
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem('jwt');
  } catch (e) {
    // ignore
  }
}

function writeStore(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    // ignore storage errors
  }
}

function createToken(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    })
  );
  return `${header}.${body}.jt_prod_signature`;
}

function isLocalDemoToken(token) {
  return typeof token === 'string' && token.endsWith('.jt_prod_signature');
}

async function tryFetch(path, options = {}) {
  if (!API_BASE) return null;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    return null;
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==========================================
// AUTH
// ==========================================
export async function loginUser({ email, password }) {
  const normalizedEmail = (email || '').trim().toLowerCase();

  const res = await tryFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalizedEmail, password }),
  });

  if (res) {
    try {
      const data = await res.json();
      if (res.ok) {
        return { ok: true, token: data.token, user: data.user };
      }
      return { ok: false, error: data.error || 'Credenciales inválidas' };
    } catch (e) {
      // fall through to local auth
    }
  }

  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!found) {
    return { ok: false, error: 'Credenciales inválidas' };
  }

  const token = createToken({ userId: found.id, email: found.email, role: found.role });
  return {
    ok: true,
    token,
    user: { id: found.id, email: found.email, role: found.role },
  };
}

export async function registerUser({ email, password }) {
  const normalizedEmail = (email || '').trim().toLowerCase();

  const res = await tryFetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalizedEmail, password }),
  });

  if (res) {
    try {
      const data = await res.json();
      if (res.ok) {
        return { ok: true, token: data.token, user: data.user };
      }
      return { ok: false, error: data.error || 'No se pudo crear la cuenta' };
    } catch (e) {
      // fall through
    }
  }

  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'Este correo ya está registrado' };
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    email: normalizedEmail,
    password,
    role: 'CLIENT',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeStore(STORAGE_KEYS.USERS, users);

  const token = createToken({ userId: newUser.id, email: newUser.email, role: newUser.role });
  return {
    ok: true,
    token,
    user: { id: newUser.id, email: newUser.email, role: newUser.role },
  };
}

// ==========================================
// ORDERS
// ==========================================
export async function getOrders() {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch('/api/orders', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      try {
        return await res.json();
      } catch (e) {
        // fall back
      }
    }
  }
  return readStore(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
}

export async function getOrderById(orderId) {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch(`/api/orders/${orderId}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      try {
        return await res.json();
      } catch (e) {
        // fall back
      }
    }
  }
  const orders = readStore(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  return (
    orders.find((o) => o.id === orderId || o.id === `JT-${orderId}`) || {
      id: orderId,
      date: new Date().toLocaleDateString('es-MX'),
      client: 'ana.garcia@ejemplo.com',
      clientName: 'Ana García',
      phone: '33 3842 7017',
      item: 'Anillo de Compromiso - Diseño a Medida',
      material: 'Oro Amarillo 18K',
      talla: '7',
      mensaje: 'Diamante central corte brillante (0.5 ct), montura clásica de 6 uñas.',
      total: '$33,640.00 MXN',
      status: 'pending',
    }
  );
}

export async function createCustomOrder({ userId, productId, customization }) {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId, productId, customization }),
    });
    if (res && res.ok) {
      try {
        return { ok: true, order: await res.json() };
      } catch (e) {
        return { ok: true };
      }
    }
  }

  const orders = readStore(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  const newOrder = {
    id: `JT-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`,
    date: new Date().toLocaleDateString('es-MX'),
    client: customization?.email || 'cliente@jacquelinetapia.com',
    clientName: customization?.nombre || 'Cliente',
    phone: customization?.telefono || '',
    item: customization?.item || `${customization?.producto || productId || 'Joya Personalizada'}${customization?.material ? ' · ' + customization.material : ''}`,
    material: customization?.material || 'Oro 14K',
    talla: customization?.talla || '',
    mensaje: customization?.mensaje || '',
    total: customization?.total || 'Por cotizar',
    status: customization?.status || 'pending',
    createdAt: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  writeStore(STORAGE_KEYS.ORDERS, orders);
  return { ok: true, order: newOrder };
}

export async function updateOrderStatus(orderId, newStatus) {
  const orders = readStore(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx >= 0) {
    orders[idx] = { ...orders[idx], status: newStatus };
    writeStore(STORAGE_KEYS.ORDERS, orders);
  }
  return { ok: true, orders };
}

export async function createClientRecord({ email, name, phone }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) return { ok: false, error: 'Correo requerido' };
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'Ya existe un cliente con ese correo' };
  }
  const newClient = {
    id: `usr-${Date.now()}`,
    email: normalizedEmail,
    name: (name || '').trim() || normalizedEmail.split('@')[0],
    phone: (phone || '').trim(),
    password: 'password123',
    role: 'CLIENT',
    createdAt: new Date().toISOString(),
  };
  users.unshift(newClient);
  writeStore(STORAGE_KEYS.USERS, users);
  return { ok: true, client: { ...newClient, totalOrders: 0 } };
}

export async function updateClientRecord(clientId, updates) {
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const idx = users.findIndex(
    (u) => u.id === clientId || (updates.originalEmail && u.email.toLowerCase() === updates.originalEmail.toLowerCase())
  );
  const normalizedEmail = (updates.email || '').trim().toLowerCase();
  if (idx >= 0) {
    const prevEmail = users[idx].email;
    users[idx] = {
      ...users[idx],
      name: (updates.name || '').trim() || users[idx].name,
      phone: (updates.phone ?? users[idx].phone ?? '').trim(),
      birthDate: updates.birthDate ?? users[idx].birthDate ?? '',
      email: normalizedEmail || prevEmail,
    };
    writeStore(STORAGE_KEYS.USERS, users);
    return { ok: true, client: users[idx] };
  }
  // If client came only from orders, promote to stored user record
  const newClient = {
    id: clientId && !String(clientId).startsWith('cli-order-') ? clientId : `usr-${Date.now()}`,
    email: normalizedEmail || updates.originalEmail,
    name: (updates.name || '').trim() || (normalizedEmail || 'cliente').split('@')[0],
    phone: (updates.phone || '').trim(),
    birthDate: updates.birthDate || '',
    password: 'password123',
    role: 'CLIENT',
    createdAt: new Date().toISOString(),
  };
  users.unshift(newClient);
  writeStore(STORAGE_KEYS.USERS, users);
  return { ok: true, client: newClient };
}

export async function getAdmins() {
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  return users
    .filter((u) => (u.role || '').toUpperCase() === 'ADMIN')
    .map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name || u.email.split('@')[0],
      adminRole: u.adminRole || 'Super Admin',
      active: u.active !== false,
      createdAt: u.createdAt || '2026-06-15T10:00:00.000Z',
    }));
}

export async function createAdminRecord({ name, email, password, adminRole }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) return { ok: false, error: 'Correo requerido' };
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'Ya existe un usuario con ese correo' };
  }
  const newAdmin = {
    id: `usr-admin-${Date.now()}`,
    email: normalizedEmail,
    name: (name || '').trim() || normalizedEmail.split('@')[0],
    password: password || 'admin123',
    role: 'ADMIN',
    adminRole: adminRole || 'Editor',
    active: true,
    createdAt: new Date().toISOString(),
  };
  users.unshift(newAdmin);
  writeStore(STORAGE_KEYS.USERS, users);
  return { ok: true, admin: newAdmin };
}

export async function updateAdminRecord(id, updates) {
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const idx = users.findIndex((u) => u.id === id);
  if (idx < 0) return { ok: false, error: 'Administrador no encontrado' };
  users[idx] = {
    ...users[idx],
    name: updates.name !== undefined ? updates.name : users[idx].name,
    email: updates.email ? updates.email.trim().toLowerCase() : users[idx].email,
    adminRole: updates.adminRole || users[idx].adminRole || 'Super Admin',
    active: updates.active !== undefined ? updates.active : users[idx].active !== false,
    ...(updates.password ? { password: updates.password } : {}),
  };
  writeStore(STORAGE_KEYS.USERS, users);
  return { ok: true, admin: users[idx] };
}

export async function deleteAdminRecord(id) {
  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const admins = users.filter((u) => (u.role || '').toUpperCase() === 'ADMIN');
  if (admins.length <= 1) {
    return { ok: false, error: 'Debe existir al menos un administrador activo.' };
  }
  writeStore(STORAGE_KEYS.USERS, users.filter((u) => u.id !== id));
  return { ok: true };
}

export function getStoreSettings() {
  const defaults = {
    storeName: 'Jacqueline Tapia Joyería',
    darkMode: false,
    orderAlerts: true,
    notificationEmail: 'admin@example.com',
    twoFactor: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch (e) {
    // ignore
  }
  return defaults;
}

export function saveStoreSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (e) {
    return false;
  }
}

export function updateAdminPassword(currentPassword, newPassword) {
  const token = localStorage.getItem('jwt');
  if (!token) return { ok: false, error: 'Sesión no válida' };
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
    const idx = users.findIndex(
      (u) => u.id === payload.userId || (payload.email && u.email.toLowerCase() === payload.email.toLowerCase())
    );
    if (idx < 0) return { ok: false, error: 'Usuario no encontrado' };
    if (users[idx].password !== currentPassword) {
      return { ok: false, error: 'La contraseña actual es incorrecta' };
    }
    users[idx] = { ...users[idx], password: newPassword };
    writeStore(STORAGE_KEYS.USERS, users);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'No se pudo actualizar la contraseña' };
  }
}

// ==========================================
// CLIENTS
// ==========================================
export async function getClients() {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch('/api/admin/clients', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      try {
        return await res.json();
      } catch (e) {
        // fall back
      }
    }
  }

  const users = readStore(STORAGE_KEYS.USERS, DEFAULT_USERS);
  const orders = readStore(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);

  const clientMap = new Map();
  users
    .filter((u) => (u.role || 'CLIENT').toUpperCase() !== 'ADMIN')
    .forEach((u) => {
      clientMap.set(u.email.toLowerCase(), {
        id: u.id,
        email: u.email,
        name: u.name || u.email.split('@')[0],
        phone: u.phone || '',
        birthDate: u.birthDate || '',
        createdAt: u.createdAt || new Date().toISOString(),
        totalOrders: 0,
      });
    });

  orders.forEach((o, idx) => {
    const key = (o.client || '').toLowerCase();
    if (!key) return;
    if (!clientMap.has(key)) {
      clientMap.set(key, {
        id: `cli-order-${idx}`,
        email: o.client,
        name: o.clientName || o.client.split('@')[0],
        phone: o.phone || '',
        createdAt: o.createdAt || new Date().toISOString(),
        totalOrders: 1,
      });
    } else {
      clientMap.get(key).totalOrders += 1;
    }
  });

  return Array.from(clientMap.values());
}

// ==========================================
// CERTIFICATES
// ==========================================
export async function getCertificates() {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch('/api/admin/certificates', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      try {
        return await res.json();
      } catch (e) {
        // fall back
      }
    }
  }
  return readStore(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
}

export async function createCertificate(orderId, certData) {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch(`/api/orders/${orderId}/certificate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(certData),
    });
    if (res && res.ok) {
      return { ok: true, remote: true, orderId };
    }
  }

  const certs = readStore(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
  const existingIdx = certs.findIndex((c) => c.orderId === orderId);
  const record = {
    id: existingIdx >= 0 ? certs[existingIdx].id : `cert-${Date.now()}`,
    certificateNumber:
      existingIdx >= 0
        ? certs[existingIdx].certificateNumber
        : `JT-CERT-${new Date().getFullYear()}-${String(certs.length + 1).padStart(3, '0')}`,
    orderId,
    createdAt: new Date().toISOString(),
    modelo: certData.modelo || '',
    material: certData.material || '',
    weight: certData.weight || '',
    carat: certData.carat || '',
    pureza: certData.pureza || '',
    color: certData.color || '',
    corte: certData.corte || '',
    piedraNatural: certData.piedraNatural || '',
    imagenJoyaUrl: certData.imagenJoyaUrl || '/images/ring.png',
    gemDetails: certData.gemDetails || '',
  };

  if (existingIdx >= 0) {
    certs[existingIdx] = record;
  } else {
    certs.unshift(record);
  }
  writeStore(STORAGE_KEYS.CERTIFICATES, certs);
  return { ok: true, remote: false, certificate: record };
}

export function openCertificateDocument(orderId, certOverride = null) {
  const token = localStorage.getItem('jwt');
  if (API_BASE && token && !isLocalDemoToken(token) && !certOverride) {
    window.open(`${API_BASE}/api/orders/${orderId}/certificate/pdf`, '_blank');
    return;
  }

  const certs = readStore(STORAGE_KEYS.CERTIFICATES, DEFAULT_CERTIFICATES);
  const cert =
    certOverride ||
    certs.find((c) => c.orderId === orderId) || {
      certificateNumber: `JT-CERT-${orderId}`,
      orderId,
      modelo: 'Joya Personalizada',
      material: 'Oro 14K',
      weight: '',
      carat: '',
      pureza: '',
      color: '',
      corte: '',
      piedraNatural: '',
      imagenJoyaUrl: '/images/ring.png',
      gemDetails: '',
    };

  const imageUrl = cert.imagenJoyaUrl || '/images/ring.png';
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Certificado de Autenticidad - ${escapeHtml(cert.certificateNumber)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { margin: 0; padding: 32px; background: #f3f4f6; font-family: 'Montserrat', sans-serif; display: flex; flex-direction: column; align-items: center; gap: 20px; }
    .toolbar { display: flex; gap: 12px; }
    .print-btn { background: #1e3c72; color: #fff; border: none; padding: 10px 22px; border-radius: 6px; font-family: 'Montserrat', sans-serif; font-weight: 600; cursor: pointer; }
    .img-btn { background: #2e8b57; color: #fff; border: none; padding: 10px 22px; border-radius: 6px; font-family: 'Montserrat', sans-serif; font-weight: 600; cursor: pointer; }
    .card { width: 856px; height: 540px; background: #ffffff; position: relative; box-sizing: border-box; padding: 40px; border: 8px solid #f8f9fa; box-shadow: 0 12px 32px rgba(0,0,0,0.12), inset 0 0 0 1px #e9ecef; overflow: hidden; }
    .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-family: 'Great Vibes', cursive; font-size: 140px; color: rgba(33, 60, 150, 0.04); white-space: nowrap; pointer-events: none; z-index: 0; }
    .table-container { position: absolute; top: 50px; left: 40px; width: 400px; z-index: 10; }
    table { border-collapse: separate; border-spacing: 4px; width: 100%; }
    th, td { height: 40px; text-align: center; vertical-align: middle; }
    .blue-box { background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color: #ffffff; font-weight: 600; font-size: 12px; letter-spacing: 1px; border-radius: 4px; text-transform: uppercase; }
    .white-box { background-color: #fafafa; border: 1px solid #d1d5db; color: #1f2937; font-weight: 500; font-size: 13px; border-radius: 4px; padding: 0 6px; }
    .col-label { width: 25%; } .col-val1 { width: 25%; } .col-piedra { width: 15%; padding: 0; } .col-val2 { width: 35%; }
    .vertical-text { writing-mode: vertical-rl; transform: rotate(180deg); display: flex; align-items: center; justify-content: center; font-size: 11px; letter-spacing: 2px; padding: 10px 0; }
    .signature-container { position: absolute; bottom: 40px; left: 50px; z-index: 10; }
    .signature { font-family: 'Great Vibes', cursive; font-size: 55px; color: #1e3c72; transform: rotate(-7deg); }
    .jewelry-container { position: absolute; top: 50px; right: 40px; width: 320px; height: 250px; display: flex; justify-content: center; align-items: center; z-index: 10; }
    .jewelry-img { max-width: 100%; max-height: 100%; object-fit: contain; filter: drop-shadow(0 10px 15px rgba(0,0,0,0.1)); }
    .info-box { position: absolute; bottom: 40px; right: 40px; width: 320px; background: linear-gradient(to right, #e5e7eb, #f3f4f6); border-radius: 12px; padding: 22px; box-sizing: border-box; border-left: 4px solid #1e3c72; z-index: 10; }
    .info-row { font-size: 13px; color: #374151; margin-bottom: 10px; display: flex; align-items: center; }
    .info-row:last-child { margin-bottom: 0; }
    .info-row strong { color: #111827; font-weight: 600; width: 100px; display: inline-block; }
    .cert-number { position: absolute; top: 20px; right: 20px; font-size: 10px; color: #9ca3af; letter-spacing: 1px; }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .card { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="print-btn" onclick="window.print()">Imprimir PDF</button>
    <button class="img-btn" onclick="exportCertImage()">Exportar como Imagen</button>
  </div>
  <div class="card">
    <div class="watermark">Jacqueline Tapia</div>
    <div class="cert-number">ID: ${escapeHtml(cert.certificateNumber)}</div>
    <div class="table-container">
      <table>
        <tr>
          <th class="blue-box col-label">CARAT:</th>
          <td class="white-box col-val1">${escapeHtml(cert.carat)}</td>
          <th class="blue-box col-piedra" rowspan="4"><div class="vertical-text">PIEDRA NATURAL</div></th>
          <td class="white-box col-val2">${escapeHtml(cert.piedraNatural)}</td>
        </tr>
        <tr>
          <th class="blue-box col-label">PUREZA:</th>
          <td class="white-box col-val1">${escapeHtml(cert.pureza)}</td>
          <td class="white-box col-val2">${escapeHtml(cert.gemDetails)}</td>
        </tr>
        <tr>
          <th class="blue-box col-label">COLOR:</th>
          <td class="white-box col-val1">${escapeHtml(cert.color)}</td>
          <td class="white-box col-val2"></td>
        </tr>
        <tr>
          <th class="blue-box col-label">CORTE:</th>
          <td class="white-box col-val1">${escapeHtml(cert.corte)}</td>
          <td class="white-box col-val2"></td>
        </tr>
      </table>
    </div>
    <div class="signature-container"><div class="signature">jacqueline tapia</div></div>
    <div class="jewelry-container"><img src="${escapeHtml(imageUrl)}" class="jewelry-img" alt="Joya" /></div>
    <div class="info-box">
      <div class="info-row"><strong>MODELO:</strong> <span>${escapeHtml(cert.modelo)}</span></div>
      <div class="info-row"><strong>MATERIAL:</strong> <span>${escapeHtml(cert.material)}</span></div>
      <div class="info-row"><strong>PESO:</strong> <span>${cert.weight ? escapeHtml(cert.weight) + ' grms' : ''}</span></div>
    </div>
  </div>
  <script>
    function exportCertImage() {
      var card = document.querySelector('.card');
      if (!card) return;
      var w = card.offsetWidth || 856, h = card.offsetHeight || 540;
      var clone = card.cloneNode(true);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
        '<foreignObject width="100%" height="100%">' +
        '<div xmlns="http://www.w3.org/1999/xhtml">' + document.querySelector('style').outerHTML + clone.outerHTML + '</div>' +
        '</foreignObject></svg>';
      var blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = w * 2; c.height = h * 2;
        var ctx = c.getContext('2d');
        ctx.scale(2, 2);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        var a = document.createElement('a');
        a.download = 'certificado-${escapeHtml(cert.certificateNumber)}.png';
        a.href = c.toDataURL('image/png');
        a.click();
      };
      img.onerror = function () { window.print(); };
      img.src = url;
    }
  </script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

// ==========================================
// CATALOG
// ==========================================
export async function getAdminCatalog() {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch('/api/admin/catalog', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      try {
        return await res.json();
      } catch (e) {
        // fall back
      }
    }
  }
  return readStore(STORAGE_KEYS.CATALOG, DEFAULT_CATALOG);
}

export async function saveAdminProduct(productData, editingId = null) {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const path = editingId ? `/api/admin/catalog/${editingId}` : '/api/admin/catalog';
    const method = editingId ? 'PUT' : 'POST';
    const res = await tryFetch(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    });
    if (res && res.ok) {
      return { ok: true };
    }
  }

  const products = readStore(STORAGE_KEYS.CATALOG, DEFAULT_CATALOG);
  if (editingId) {
    const idx = products.findIndex((p) => p.id === editingId);
    if (idx >= 0) {
      products[idx] = { ...products[idx], ...productData };
    }
  } else {
    products.unshift({
      id: `cat-${Date.now()}`,
      ...productData,
    });
  }
  writeStore(STORAGE_KEYS.CATALOG, products);
  return { ok: true };
}

export async function deleteAdminProduct(id) {
  const token = localStorage.getItem('jwt');
  if (token && !isLocalDemoToken(token)) {
    const res = await tryFetch(`/api/admin/catalog/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res && res.ok) {
      return { ok: true };
    }
  }

  const products = readStore(STORAGE_KEYS.CATALOG, DEFAULT_CATALOG);
  writeStore(
    STORAGE_KEYS.CATALOG,
    products.filter((p) => p.id !== id)
  );
  return { ok: true };
}

export async function getPublicProducts() {
  if (API_BASE) {
    const res = await tryFetch('/api/public/products');
    if (res && res.ok) {
      try {
        const data = await res.json();
        if (Array.isArray(data)) return data;
      } catch (e) {
        // fall through
      }
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATALOG);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const defaultIds = new Set(DEFAULT_CATALOG.map((p) => p.id));
        return parsed.filter((p) => !defaultIds.has(p.id));
      }
    }
  } catch (e) {
    // ignore
  }
  return [];
}
