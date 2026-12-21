import React, { useState, useEffect, useMemo } from 'react';
import { Shield, Search, UserCheck, ShieldCheck, Plus, Edit2, Trash2, X } from 'lucide-react';
import { getAdmins, createAdminRecord, updateAdminRecord, deleteAdminRecord } from '../../services/api';

const AVATAR_COLORS = ['#0f172a', '#b45309', '#4f46e5', '#0f766e', '#9333ea', '#be123c'];

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '');
}

export default function AdminsModule() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notice, setNotice] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', adminRole: 'Super Admin', password: '' });
  const [formError, setFormError] = useState('');

  const loadAdmins = async () => {
    try {
      const data = await getAdmins();
      setAdmins(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const filteredAdmins = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q) ||
        (a.adminRole || '').toLowerCase().includes(q)
    );
  }, [admins, searchTerm]);

  const openModal = (admin = null) => {
    setFormError('');
    if (admin) {
      setEditingAdmin(admin);
      setFormData({
        name: admin.name || '',
        email: admin.email || '',
        adminRole: admin.adminRole || 'Super Admin',
        password: '',
      });
    } else {
      setEditingAdmin(null);
      setFormData({ name: '', email: '', adminRole: 'Editor', password: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const res = editingAdmin
      ? await updateAdminRecord(editingAdmin.id, formData)
      : await createAdminRecord(formData);

    if (res.ok) {
      setShowModal(false);
      await loadAdmins();
      setNotice(editingAdmin ? 'Administrador actualizado.' : 'Administrador agregado correctamente.');
      setTimeout(() => setNotice(''), 3000);
    } else {
      setFormError(res.error || 'No se pudo guardar el administrador.');
    }
  };

  const handleToggleActive = async (admin) => {
    await updateAdminRecord(admin.id, { active: !admin.active });
    await loadAdmins();
  };

  const handleDelete = async (admin) => {
    if (!window.confirm(`¿Eliminar el acceso de ${admin.email}?`)) return;
    const res = await deleteAdminRecord(admin.id);
    if (!res.ok) {
      alert(res.error || 'No se pudo eliminar.');
      return;
    }
    await loadAdmins();
  };

  if (loading) {
    return (
      <div className="admin-content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="admin-spinner" />
      </div>
    );
  }

  const superCount = admins.filter((a) => (a.adminRole || '').toLowerCase().includes('super')).length;
  const activeCount = admins.filter((a) => a.active !== false).length;

  return (
    <div className="admin-content-area fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Administradores</h1>
          <p className="admin-page-subtitle">{admins.length} cuentas con acceso al panel</p>
        </div>
        <button type="button" className="btn-admin-gold" onClick={() => openModal(null)}>
          <Plus size={15} /> Nuevo Administrador
        </button>
      </div>

      {notice && <div className="admin-toast">{notice}</div>}

      <div className="clients-compact-stats">
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-purple"><Shield size={20} /></div>
          <div>
            <div className="compact-stat-value">{admins.length}</div>
            <div className="compact-stat-label">Total Administradores</div>
          </div>
        </div>
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-gold"><ShieldCheck size={20} /></div>
          <div>
            <div className="compact-stat-value">{superCount}</div>
            <div className="compact-stat-label">Super Admins</div>
          </div>
        </div>
        <div className="compact-stat-card">
          <div className="compact-stat-icon icon-green"><UserCheck size={20} /></div>
          <div>
            <div className="compact-stat-value">{activeCount}</div>
            <div className="compact-stat-label">Cuentas Activas</div>
          </div>
        </div>
      </div>

      <div className="module-controls">
        <div className="search-bar search-bar-pill">
          <Search size={17} color="#6b7280" />
          <input
            type="text"
            placeholder="Buscar administrador por nombre o correo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Administrador</th>
              <th>Registro</th>
              <th>Rol</th>
              <th>Estado</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredAdmins.map((admin, idx) => (
              <tr key={admin.id}>
                <td>
                  <div className="client-cell">
                    <div
                      className="client-row-avatar"
                      style={{ backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                    >
                      {(admin.name || admin.email || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="client-cell-name">{admin.name}</div>
                      <div className="client-cell-email">{admin.email}</div>
                    </div>
                  </div>
                </td>
                <td>{formatShortDate(admin.createdAt)}</td>
                <td>
                  <span className="pill-soft-gold">{admin.adminRole || 'Super Admin'}</span>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(admin)}
                    className={`status-badge ${admin.active !== false ? 'status-completed' : 'status-pending'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    title="Cambiar estado"
                  >
                    {admin.active !== false ? 'Activo' : 'Inactivo'}
                  </button>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="action-buttons" style={{ justifyContent: 'flex-end' }}>
                    <button type="button" className="btn-row-pill btn-row-edit" onClick={() => openModal(admin)}>
                      <Edit2 size={13} /> Editar
                    </button>
                    <button
                      type="button"
                      className="btn-icon-soft"
                      onClick={() => handleDelete(admin)}
                      title="Eliminar administrador"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredAdmins.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                  No se encontraron administradores.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content-glass admin-modal-card" style={{ maxWidth: '460px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3>{editingAdmin ? 'Editar Administrador' : 'Nuevo Administrador'}</h3>
                {editingAdmin && <p className="admin-modal-sub">{editingAdmin.email}</p>}
              </div>
              <button type="button" className="modal-close-circle" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-form-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  className="glass-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej. Jacqueline Tapia"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  className="glass-input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="admin@jacquelinetapia.com"
                  required
                />
              </div>
              <div className="admin-form-grid-2">
                <div className="admin-form-group">
                  <label>Rol</label>
                  <select
                    className="glass-input"
                    value={formData.adminRole}
                    onChange={(e) => setFormData({ ...formData, adminRole: e.target.value })}
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Editor">Editor</option>
                    <option value="Asesor">Asesor</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>{editingAdmin ? 'Nueva Contraseña (opcional)' : 'Contraseña'}</label>
                  <input
                    type="password"
                    className="glass-input"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••"
                    required={!editingAdmin}
                  />
                </div>
              </div>
              {formError && <p style={{ color: '#c0392b', fontSize: '0.85rem', marginBottom: '12px' }}>{formError}</p>}
              <div className="admin-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn-admin-gold">
                  {editingAdmin ? 'Guardar Cambios' : 'Crear Administrador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
