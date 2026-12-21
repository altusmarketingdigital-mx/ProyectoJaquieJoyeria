import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Navbar from '../components/Navbar';
import { loginUser, registerUser } from '../services/api';
import './LoginPage.css';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const data = isLogin
        ? await loginUser({ email, password })
        : await registerUser({ email, password });

      if (data.ok && data.token) {
        localStorage.setItem('jwt', data.token);
        const payload = JSON.parse(atob(data.token.split('.')[1]));
        if (payload.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/cliente');
        }
      } else {
        setError(data.error || 'Credenciales inválidas');
      }
    } catch (err) {
      setError('Error de conexión');
    }
  };

  return (
    <div className="login-page fade-in">
      <Navbar />
      
      <div className="split-layout">
        <div 
          className="split-image" 
          style={{ backgroundImage: `url('/images/acceso-privado-esmeralda.jpg')` }}
        ></div>
        
        <div className="split-content">
          <div className="login-container fade-in-up" style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
            
            <div className="order-header" style={{ textAlign: 'left', marginBottom: '2rem' }}>
              <h2 className="editorial-title">Acceso Privado</h2>
              <p className="editorial-subtitle">Bienvenido de vuelta a Jacqueline Tapia.</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group editorial-input">
                <label htmlFor="email">Correo Electrónico</label>
                <input 
                  type="email" 
                  id="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  className="form-control"
                  placeholder="correo@ejemplo.com"
                />
              </div>
              
              <div className="form-group editorial-input">
                <label htmlFor="password">Contraseña</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    id="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    className="form-control password-control"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
                  </button>
                </div>
              </div>

              {error && <div className="error-message fade-in">{error}</div>}

              <button type="submit" className="btn-premium filled" style={{ width: '100%', marginTop: '1rem' }}>
                {isLogin ? 'Ingresar' : 'Crear Cuenta'}
              </button>
            </form>

            <div className="login-toggle">
              {isLogin ? '¿No tiene una cuenta?' : '¿Ya es cliente?'}
              <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} style={{
                background: 'none', border: 'none', color: 'var(--color-text-primary)', 
                fontFamily: 'var(--font-heading)', fontSize: '1rem', fontStyle: 'italic',
                cursor: 'pointer', textDecoration: 'underline', marginLeft: '10px'
              }}>
                {isLogin ? 'Regístrese aquí' : 'Inicie sesión'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
