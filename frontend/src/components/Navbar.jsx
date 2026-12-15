import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Menu, X, ChevronRight, Gem, Search } from 'lucide-react';
import GlobalSearchModal from './GlobalSearchModal';
import { getCurrentUser, logoutUser } from '../services/api';
import './Navbar.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const isAdmin = currentUser?.role === 'ADMIN';

  const handleLogout = () => {
    logoutUser();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const navItems = [
    { name: 'Inicio', path: '/' },
    { name: 'Acerca de', path: '/acerca-de' },
    { name: 'Catálogo', path: '/catalog' },
    { name: 'Gemas', path: '/gemas' },
    { name: 'Historias', path: '/historias' },
    { name: 'Contacto', path: '/contacto' },
  ];

  const handleNavClick = (path) => {
    setMobileMenuOpen(false);
    if (path.includes('#')) {
      const hash = path.substring(path.indexOf('#'));
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (path === '/catalog' || path === '/gemas' || path === '/acerca-de' || path === '/historias' || path === '/contacto') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isActive = (itemPath) => {
    if (itemPath === '/') {
      return location.pathname === '/' && !location.hash;
    }
    if (itemPath.includes('#')) {
      return location.hash === itemPath.substring(itemPath.indexOf('#'));
    }
    if (itemPath === '/gemas') {
      return location.pathname === '/gemas';
    }
    if (itemPath === '/acerca-de') {
      return location.pathname === '/acerca-de';
    }
    if (itemPath === '/historias') {
      return location.pathname === '/historias';
    }
    if (itemPath === '/contacto') {
      return location.pathname === '/contacto';
    }
    return location.pathname.startsWith(itemPath);
  };

  return (
    <>
      <header className="jt-navbar-header">
        <nav className="jt-main-nav">
          <div className="jt-nav-container">
            
            {/* Mobile hamburger button */}
            <button 
              className="jt-mobile-toggle" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Official Brand Logo */}
            <div className="jt-brand-logo">
              <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Jacqueline Tapia Joyería Inicio">
                <img 
                  src="/images/logo.png" 
                  alt="Jacqueline Tapia Joyería - Emociones que brillan" 
                  className="jt-navbar-logo-img" 
                />
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <ul className="jt-nav-menu">
              {navItems.map((item) => (
                <li key={item.name} className="jt-nav-item">
                  <Link
                    to={item.path}
                    onClick={() => handleNavClick(item.path)}
                    className={`jt-nav-link ${isActive(item.path) ? 'active' : ''}`}
                  >
                    {item.name}
                    {isActive(item.path) && <span className="active-dot" />}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Right Action Icons & User Menu */}
            <div className="jt-nav-actions">
              {/* General Search Button */}
              <button 
                className="jt-search-trigger-btn"
                onClick={() => setSearchModalOpen(true)}
                aria-label="Abrir buscador general"
                title="Buscar en todo el sitio"
              >
                <Search size={18} />
                <span className="search-trigger-label d-none-mobile">Buscar</span>
              </button>

              <Link to="/order" className="btn-nav-custom d-none-mobile">
                <Gem size={14} style={{ marginRight: '6px' }} />
                <span>Diseño a Medida</span>
              </Link>

              <div className="jt-user-menu-wrapper">
                <button 
                  className="jt-action-icon-btn" 
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-label="Cuenta de usuario"
                >
                  <User size={20} strokeWidth={1.5} />
                </button>

                {userDropdownOpen && (
                  <div className="jt-user-dropdown fade-in-up">
                    <div className="dropdown-header">
                      <span>{currentUser ? currentUser.email : 'Área Privada'}</span>
                    </div>
                    {currentUser ? (
                      <>
                        {isAdmin ? (
                          <Link to="/admin" onClick={() => setUserDropdownOpen(false)}>
                            Panel Administrativo
                          </Link>
                        ) : (
                          <Link to="/cliente" onClick={() => setUserDropdownOpen(false)}>
                            Mi Panel Cliente
                          </Link>
                        )}
                        <Link to="/order" onClick={() => setUserDropdownOpen(false)}>
                          Solicitar Pieza Única
                        </Link>
                        <div className="dropdown-divider"></div>
                        <button type="button" className="dropdown-logout-btn" onClick={handleLogout}>
                          Cerrar Sesión
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/login" onClick={() => setUserDropdownOpen(false)}>
                          Iniciar Sesión
                        </Link>
                        <Link to="/order" onClick={() => setUserDropdownOpen(false)}>
                          Solicitar Pieza Única
                        </Link>
                        <div className="dropdown-divider"></div>
                        <Link to="/admin" onClick={() => setUserDropdownOpen(false)}>
                          Panel Administrativo
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Dropdown Drawer */}
          {mobileMenuOpen && (
            <div className="jt-mobile-drawer fade-in">
              {/* Mobile Search Button */}
              <div style={{ padding: '0 1rem 1rem' }}>
                <button 
                  className="jt-search-mobile-bar"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchModalOpen(true);
                  }}
                >
                  <Search size={16} />
                  <span>Buscar piezas, gemas, oro...</span>
                </button>
              </div>

              <ul className="jt-mobile-list">
                {navItems.map((item) => (
                  <li key={item.name}>
                    <Link 
                      to={item.path} 
                      onClick={() => handleNavClick(item.path)}
                      className={`jt-mobile-link ${isActive(item.path) ? 'active' : ''}`}
                    >
                      <span>{item.name}</span>
                      <ChevronRight size={16} />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="jt-mobile-footer-actions">
                <Link to="/order" onClick={() => setMobileMenuOpen(false)} className="btn-premium filled" style={{ width: '100%', textAlign: 'center' }}>
                  Crear Pieza a Medida
                </Link>
                <div className="jt-mobile-secondary-links">
                  {currentUser ? (
                    <>
                      <Link to={isAdmin ? '/admin' : '/cliente'} onClick={() => setMobileMenuOpen(false)}>
                        {isAdmin ? 'Panel Admin' : 'Mi Panel Cliente'}
                      </Link>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', cursor: 'pointer', padding: 0 }}
                      >
                        Cerrar Sesión
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Iniciar Sesión</Link>
                      <span>•</span>
                      <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Panel Admin</Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Global Interactive Search Modal */}
      <GlobalSearchModal 
        isOpen={searchModalOpen} 
        onClose={() => setSearchModalOpen(false)} 
      />
    </>
  );
}
