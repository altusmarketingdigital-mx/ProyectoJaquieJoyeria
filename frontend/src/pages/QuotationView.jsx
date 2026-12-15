import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getOrderById, updateOrderStatus, getCurrentUser } from '../services/api';
import './QuotationView.css';

export default function QuotationView() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentUser = getCurrentUser();
  const backRoute = currentUser?.role === 'ADMIN' ? '/admin' : currentUser ? '/cliente' : '/';

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getOrderById(orderId);
        setOrder(data);
      } catch (err) {
        setError("Error al cargar la cotización");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const acceptQuotation = async () => {
    if (order?.id) {
      await updateOrderStatus(order.id, 'completed');
      setOrder(prev => prev ? { ...prev, status: 'completed' } : prev);
    }
    alert('¡Cotización aceptada! Estado actualizado a Completado.');
    navigate(backRoute);
  };

  const requestAdjustment = async () => {
    if (order?.id) {
      await updateOrderStatus(order.id, 'processing');
      setOrder(prev => prev ? { ...prev, status: 'processing' } : prev);
    }
    alert('Solicitud de ajuste registrada. Estado actualizado a En Producción.');
  };

  const statusLabels = {
    pending: 'Pendiente',
    processing: 'En Producción',
    completed: 'Completado',
  };

  if (loading) return <div className="loading" style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>Cargando...</div>;
  if (error) return <div className="error" style={{height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', color:'red'}}>{error}</div>;

  return (
    <div className="quotation-page">
      <Navbar />

      <div className="invoice-container">
        <div className="invoice-header">
          <div className="brand-section">
            <h2>Jacqueline Tapia</h2>
            <p>FINE JEWELRY</p>
          </div>
          <div className="meta-section">
            <h3>COTIZACIÓN</h3>
            <p><strong>Folio:</strong> #{order?.id || orderId || 'JT-0924'}</p>
            <p><strong>Fecha:</strong> {order?.date || new Date().toLocaleDateString('es-MX')}</p>
            <p><strong>Estado:</strong> {statusLabels[order?.status] || order?.status || 'Pendiente'}</p>
          </div>
        </div>

        <div className="invoice-client">
          <h4>Datos del Cliente</h4>
          <p><strong>Nombre:</strong> {order?.clientName || order?.user?.email?.split('@')[0] || 'Ana García'}</p>
          <p><strong>Correo:</strong> {order?.client || order?.user?.email || 'ana@ejemplo.com'}</p>
          <p><strong>Teléfono:</strong> {order?.phone || '33 3842 7017'}</p>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>Descripción del Diseño</th>
              <th style={{textAlign: 'right'}}>Precio Estimado</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div className="item-name">{order?.item || 'Anillo de Compromiso - Diseño a Medida'}</div>
                <div className="item-desc">
                  Material: {order?.material || 'Oro Amarillo 18k'}<br/>
                  {order?.talla ? (<>Talla: {order.talla}<br/></>) : null}
                  Detalles: {order?.mensaje || 'Diamante central corte brillante (0.5 ct), montura clásica de 6 uñas.'}
                </div>
              </td>
              <td className="item-price" style={{textAlign: 'right', verticalAlign: 'top'}}>{order?.total || '$ 28,500.00 MXN'}</td>
            </tr>
          </tbody>
        </table>

        <div className="invoice-totals">
          <div className="total-row grand">
            <span>Total Estimado:</span>
            <span className="amount">{order?.total || '$ 33,640.00 MXN'}</span>
          </div>
        </div>

        <div className="invoice-actions">
          <button className="btn-secondary" onClick={() => navigate(backRoute)}>Volver al Panel</button>
          <button className="btn-secondary" onClick={requestAdjustment}>Solicitar Ajuste</button>
          <button className="btn-premium filled" onClick={acceptQuotation}>Aceptar y Continuar</button>
        </div>
      </div>
    </div>
  );
}
