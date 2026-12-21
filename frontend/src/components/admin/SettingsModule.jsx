import React, { useState } from 'react';
import { Save, Bell, Shield, Monitor, LayoutTemplate, X } from 'lucide-react';
import { getStoreSettings, saveStoreSettings, updateAdminPassword } from '../../services/api';
import HomeCMSModule from './HomeCMSModule';

export default function SettingsModule({ onDarkModeChange }) {
  const [settingsTab, setSettingsTab] = useState('general');
  const [settings, setSettings] = useState(() => getStoreSettings());
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');

  const handleToggleDarkMode = (checked) => {
    const next = { ...settings, darkMode: checked };
    setSettings(next);
    saveStoreSettings(next);
    if (onDarkModeChange) onDarkModeChange(checked);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    saveStoreSettings(settings);
    setTimeout(() => {
      setSaving(false);
      setNotice('Configuración guardada exitosamente.');
      setTimeout(() => setNotice(''), 3500);
    }, 300);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPwdError('');
    if (pwdForm.next.length < 4) {
      setPwdError('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (pwdForm.next !== pwdForm.confirm) {
      setPwdError('Las contraseñas nuevas no coinciden.');
      return;
    }
    const res = updateAdminPassword(pwdForm.current, pwdForm.next);
    if (res.ok) {
      setShowPwdModal(false);
      setPwdForm({ current: '', next: '', confirm: '' });
      setNotice('Contraseña actualizada correctamente.');
      setTimeout(() => setNotice(''), 3500);
    } else {
      setPwdError(res.error || 'No se pudo actualizar la contraseña.');
    }
  };

  return (
    <div className="admin-content-area fade-in">
      <div className="admin-page-header">
        <div>
          <h1>Configuración de la Tienda</h1>
          <p className="admin-page-subtitle">Personaliza preferencias generales, seguridad y contenido de inicio</p>
        </div>
        {settingsTab === 'general' && (
          <button type="button" className="btn-admin-gold" onClick={handleSave} disabled={saving}>
            <Save size={15} />
            {saving ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        )}
      </div>

      <div className="settings-tabs-row">
        <button
          type="button"
          className={`settings-tab-btn ${settingsTab === 'general' ? 'active' : ''}`}
          onClick={() => setSettingsTab('general')}
        >
          <Monitor size={15} /> Preferencias y Seguridad
        </button>
        <button
          type="button"
          className={`settings-tab-btn ${settingsTab === 'home_cms' ? 'active' : ''}`}
          onClick={() => setSettingsTab('home_cms')}
        >
          <LayoutTemplate size={15} /> Página de Inicio (CMS)
        </button>
      </div>

      {settingsTab === 'home_cms' ? (
        <HomeCMSModule />
      ) : (
        <>
      {notice && <div className="admin-toast">{notice}</div>}

      <div className="settings-grid mt-20">
        <div className="settings-section">
          <h3><Monitor size={18} /> Apariencia y Tienda</h3>
          <div className="settings-card">
            <div className="setting-item">
              <div>
                <h4>Nombre de la Tienda</h4>
                <p>El nombre visible para tus clientes.</p>
              </div>
              <input
                type="text"
                className="setting-input"
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              />
            </div>
            <div className="setting-item">
              <div>
                <h4>Modo Oscuro</h4>
                <p>Activar el tema oscuro en el panel.</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={(e) => handleToggleDarkMode(e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3><Bell size={18} /> Notificaciones</h3>
          <div className="settings-card">
            <div className="setting-item">
              <div>
                <h4>Alertas de Nuevos Pedidos</h4>
                <p>Recibir un correo cuando haya un nuevo pedido.</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.orderAlerts}
                  onChange={(e) => setSettings({ ...settings, orderAlerts: e.target.checked })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div>
                <h4>Correo de Notificaciones</h4>
              </div>
              <input
                type="email"
                className="setting-input"
                value={settings.notificationEmail}
                onChange={(e) => setSettings({ ...settings, notificationEmail: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3><Shield size={18} /> Seguridad</h3>
          <div className="settings-card">
            <div className="setting-item">
              <div>
                <h4>Autenticación en Dos Pasos (2FA)</h4>
                <p>Mayor seguridad para tu cuenta de administrador.</p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.twoFactor}
                  onChange={(e) => setSettings({ ...settings, twoFactor: e.target.checked })}
                />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item" style={{ borderBottom: 'none' }}>
              <button
                type="button"
                className="btn-premium outline small"
                onClick={() => { setPwdError(''); setShowPwdModal(true); }}
              >
                Cambiar Contraseña
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPwdModal && (
        <div className="modal-overlay" onClick={() => setShowPwdModal(false)}>
          <div className="modal-content-glass" style={{ maxWidth: '420px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Cambiar Contraseña</h3>
              <button type="button" onClick={() => setShowPwdModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Contraseña Actual</label>
                <input
                  type="password"
                  className="glass-input"
                  value={pwdForm.current}
                  onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Nueva Contraseña</label>
                <input
                  type="password"
                  className="glass-input"
                  value={pwdForm.next}
                  onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                  required
                />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', color: '#555' }}>Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  className="glass-input"
                  value={pwdForm.confirm}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                  required
                />
              </div>
              {pwdError && <p style={{ color: '#c0392b', fontSize: '0.85rem', marginBottom: '12px' }}>{pwdError}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn-modal-cancel" onClick={() => setShowPwdModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-admin-gold">
                  Actualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
