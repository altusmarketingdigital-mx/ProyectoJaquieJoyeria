import React, { useState, useEffect } from 'react';
import { getAdminCatalog, saveAdminProduct, deleteAdminProduct } from '../../services/api';

const CatalogModule = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    material: '',
    gemstone: '',
    priceBase: '',
    imageUrl: ''
  });

  const fetchProducts = async () => {
    try {
      const data = await getAdminCatalog();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        category: product.category,
        material: product.material,
        gemstone: product.gemstone || '',
        priceBase: product.priceBase,
        imageUrl: product.imageUrl || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        category: '',
        material: '',
        gemstone: '',
        priceBase: '',
        imageUrl: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, priceBase: parseFloat(formData.priceBase) };

    try {
      const result = await saveAdminProduct(payload, editingProduct ? editingProduct.id : null);
      if (result.ok) {
        handleCloseModal();
        fetchProducts();
      } else {
        alert('Error guardando el producto');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    
    try {
      const result = await deleteAdminProduct(id);
      if (result.ok) {
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="admin-content-area" style={{display:'flex', justifyContent:'center', alignItems:'center'}}>Cargando catálogo...</div>;

  return (
    <div className="admin-content-area fade-in catalog-module">
      <div className="admin-page-header">
        <div>
          <h1>Catálogo de Joyas</h1>
          <p className="admin-page-subtitle">Administra las joyas prediseñadas de tu tienda</p>
        </div>
        <button type="button" className="btn-admin-gold" onClick={() => handleOpenModal()}>
          + Nuevo Producto
        </button>
      </div>

      <div className="catalog-grid">
        {products.map(product => (
          <div key={product.id} className="catalog-card">
            <div className="catalog-img-wrapper">
              <img 
                src={product.imageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&auto=format&fit=crop&q=60'} 
                alt={product.name} 
                className="catalog-img" 
              />
              <div className="catalog-actions">
                <button className="btn-icon edit" onClick={() => handleOpenModal(product)}>✏️</button>
                <button className="btn-icon delete" onClick={() => handleDelete(product.id)}>🗑️</button>
              </div>
            </div>
            <div className="catalog-info">
              <span className="catalog-category">{product.category}</span>
              <h3 className="catalog-name">{product.name}</h3>
              <p className="catalog-material">{product.material} {product.gemstone && `• ${product.gemstone}`}</p>
              <div className="catalog-price">
                ${parseFloat(product.priceBase).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="empty-state" style={{gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#888'}}>
            No hay productos registrados en el catálogo.
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content-glass admin-modal-card catalog-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <h3>{editingProduct ? 'Editar Producto' : 'Añadir al Catálogo'}</h3>
                <p className="admin-modal-sub">Actualiza la ficha de la pieza en el catálogo digital.</p>
              </div>
              <button type="button" className="modal-close-circle" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="catalog-form">
              
              <div className="admin-form-group">
                <label>Nombre del Modelo</label>
                <input type="text" name="name" className="glass-input" value={formData.name} onChange={handleChange} required placeholder="Ej. Anillo Solitario Diamante" />
              </div>

              <div className="admin-form-grid-2">
                <div className="admin-form-group">
                  <label>Categoría</label>
                  <select name="category" className="glass-input" value={formData.category} onChange={handleChange} required>
                    <option value="">Selecciona...</option>
                    <option value="Anillos de compromiso">Anillos de compromiso</option>
                    <option value="Churumbelas">Churumbelas</option>
                    <option value="Nupciales">Nupciales</option>
                    <option value="Anillos">Anillos</option>
                    <option value="Argollas">Argollas</option>
                    <option value="Dijes">Dijes</option>
                    <option value="Broqueles">Broqueles</option>
                    <option value="Pulseras">Pulseras</option>
                    <option value="Mancuernillas">Mancuernillas</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Material (Metal)</label>
                  <input type="text" name="material" className="glass-input" value={formData.material} onChange={handleChange} required placeholder="Ej. Oro Blanco 18K" />
                </div>
              </div>

              <div className="admin-form-grid-2">
                <div className="admin-form-group">
                  <label>Piedra (Opcional)</label>
                  <input type="text" name="gemstone" className="glass-input" value={formData.gemstone} onChange={handleChange} placeholder="Ej. Zafiro Azul" />
                </div>
                <div className="admin-form-group">
                  <label>Precio Base (MXN)</label>
                  <input type="number" name="priceBase" className="glass-input" value={formData.priceBase} onChange={handleChange} required step="0.01" min="0" />
                </div>
              </div>

              <div className="admin-form-group">
                <label>URL de la Imagen</label>
                <input type="url" name="imageUrl" className="glass-input" value={formData.imageUrl} onChange={handleChange} placeholder="https://ejemplo.com/imagen.jpg" />
              </div>

              <div className="admin-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={handleCloseModal}>Cancelar</button>
                <button type="submit" className="btn-admin-gold">{editingProduct ? 'Actualizar' : 'Guardar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogModule;
