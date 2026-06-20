import { useState, useEffect } from 'react';
import { productsAPI } from '../services/api';

export default function StockControl() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustData, setAdjustData] = useState({ quantity: 0, operation: 'add' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    product_name: '', sku: '', type: 'raw_material', price: '', quantity: 0, min_stock_level: 5,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const { data } = await productsAPI.getAll({ search: search || undefined });
      setProducts(data);
    } catch (err) {
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await productsAPI.update(editingId, form);
        setSuccess('Product updated!');
      } else {
        await productsAPI.create(form);
        setSuccess('Product created!');
      }
      resetForm();
      loadProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleEdit = (product) => {
    setForm({
      product_name: product.product_name,
      sku: product.sku,
      type: product.type,
      price: product.price,
      quantity: product.quantity,
      min_stock_level: product.min_stock_level,
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productsAPI.delete(id);
      loadProducts();
      setSuccess('Product deleted.');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError('Failed to delete product.');
    }
  };

  const handleAdjust = async () => {
    try {
      await productsAPI.adjustStock(adjustModal.id, adjustData);
      setAdjustModal(null);
      setAdjustData({ quantity: 0, operation: 'add' });
      loadProducts();
      setSuccess('Stock adjusted!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Stock adjustment failed.');
    }
  };

  const resetForm = () => {
    setForm({ product_name: '', sku: '', type: 'raw_material', price: '', quantity: 0, min_stock_level: 5 });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>📦 Stock Control</h1>
          <p className="subtitle">Manage inventory and monitor stock levels</p>
        </div>
        <button className="btn btn--primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? '✕ Cancel' : '+ Add Product'}
        </button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      {showForm && (
        <div className="card card--form slide-down">
          <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={handleCreate} className="inline-form">
            <div className="form-row">
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>SKU</label>
                <input type="text" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="raw_material">Raw Material</option>
                  <option value="finished_product">Finished Product</option>
                </select>
              </div>
              <div className="form-group">
                <label>Price (Rs.)</label>
                <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>Min Stock Level</label>
                <input type="number" value={form.min_stock_level} onChange={(e) => setForm({ ...form, min_stock_level: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary">{editingId ? 'Update' : 'Create'}</button>
              {editingId && <button type="button" className="btn btn--ghost" onClick={resetForm}>Cancel Edit</button>}
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="card card--search">
        <input
          type="text"
          placeholder="🔍 Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Products Table */}
      <div className="card">
        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">No products found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Min Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const isLow = p.quantity <= p.min_stock_level;
                  return (
                    <tr key={p.id} className={isLow ? 'row-danger' : ''}>
                      <td><strong>{p.product_name}</strong></td>
                      <td><code>{p.sku}</code></td>
                      <td>
                        <span className={`badge badge--${p.type === 'raw_material' ? 'info' : 'primary'}`}>
                          {p.type === 'raw_material' ? 'Raw Material' : 'Finished'}
                        </span>
                      </td>
                      <td>Rs. {Number(p.price).toLocaleString()}</td>
                      <td className={isLow ? 'text-danger' : ''}><strong>{p.quantity}</strong></td>
                      <td>{p.min_stock_level}</td>
                      <td>
                        {isLow ? (
                          <span className="badge badge--danger pulse">⚠ Low Stock</span>
                        ) : (
                          <span className="badge badge--success">✓ OK</span>
                        )}
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn btn--ghost btn--sm" onClick={() => setAdjustModal(p)}>⚙ Adjust</button>
                          <button className="btn btn--ghost btn--sm" onClick={() => handleEdit(p)}>✏ Edit</button>
                          <button className="btn btn--danger btn--sm" onClick={() => handleDelete(p.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Stock Modal */}
      {adjustModal && (
        <div className="modal-overlay" onClick={() => setAdjustModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Adjust Stock — {adjustModal.product_name}</h3>
            <p className="subtitle">Current quantity: <strong>{adjustModal.quantity}</strong></p>
            <div className="form-group">
              <label>Operation</label>
              <select value={adjustData.operation} onChange={(e) => setAdjustData({ ...adjustData, operation: e.target.value })}>
                <option value="add">Add</option>
                <option value="subtract">Subtract</option>
                <option value="set">Set To</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" min="0" value={adjustData.quantity} onChange={(e) => setAdjustData({ ...adjustData, quantity: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="modal-actions">
              <button className="btn btn--ghost" onClick={() => setAdjustModal(null)}>Cancel</button>
              <button className="btn btn--primary" onClick={handleAdjust}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
