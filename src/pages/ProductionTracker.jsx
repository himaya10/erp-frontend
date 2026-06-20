import { useState, useEffect } from 'react';
import { productionsAPI, productsAPI } from '../services/api';

const STATUS_CONFIG = {
  pending: { label: 'Pending', class: 'warning', next: 'in_progress', nextLabel: 'Start Production' },
  in_progress: { label: 'In Progress', class: 'info', next: 'completed', nextLabel: 'Mark Completed' },
  completed: { label: 'Completed', class: 'success', next: null, nextLabel: null },
};

export default function ProductionTracker() {
  const [productions, setProductions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ product_id: '', quantity: 1, production_date: new Date().toISOString().split('T')[0] });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prodRes, prodsRes] = await Promise.all([
        productionsAPI.getAll(filter ? { status: filter } : {}),
        productsAPI.getAll(),
      ]);
      setProductions(prodRes.data);
      setProducts(prodsRes.data);
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      productionsAPI.getAll(filter ? { status: filter } : {}).then(({ data }) => setProductions(data));
    }
  }, [filter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await productionsAPI.create(form);
      setSuccess('Production run created!');
      setShowForm(false);
      setForm({ product_id: '', quantity: 1, production_date: new Date().toISOString().split('T')[0] });
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create production.');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await productionsAPI.updateStatus(id, newStatus);
      setSuccess(newStatus === 'completed' ? 'Production completed! Stock updated.' : 'Status updated!');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this production run?')) return;
    try {
      await productionsAPI.delete(id);
      loadData();
      setSuccess('Production run deleted.');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError('Failed to delete production.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>🏭 Production Tracker</h1>
          <p className="subtitle">Manage manufacturing runs and track status</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Production Run'}
        </button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      {showForm && (
        <div className="card card--form slide-down">
          <h3>Create Production Run</h3>
          <form onSubmit={handleCreate} className="inline-form">
            <div className="form-row">
              <div className="form-group">
                <label>Product</label>
                <select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} required>
                  <option value="">Select a product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.product_name} ({p.sku})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })} required />
              </div>
              <div className="form-group">
                <label>Production Date</label>
                <input type="date" value={form.production_date} onChange={(e) => setForm({ ...form, production_date: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="btn btn--primary">Create Run</button>
          </form>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="filter-tabs">
        <button className={`tab ${filter === '' ? 'tab--active' : ''}`} onClick={() => setFilter('')}>All</button>
        <button className={`tab ${filter === 'pending' ? 'tab--active' : ''}`} onClick={() => setFilter('pending')}>Pending</button>
        <button className={`tab ${filter === 'in_progress' ? 'tab--active' : ''}`} onClick={() => setFilter('in_progress')}>In Progress</button>
        <button className={`tab ${filter === 'completed' ? 'tab--active' : ''}`} onClick={() => setFilter('completed')}>Completed</button>
      </div>

      {/* Productions List */}
      <div className="card">
        {loading ? (
          <div className="loading">Loading productions...</div>
        ) : productions.length === 0 ? (
          <div className="empty-state">No production runs found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {productions.map((p) => {
                  const statusCfg = STATUS_CONFIG[p.status];
                  return (
                    <tr key={p.id}>
                      <td><code>#{p.id}</code></td>
                      <td><strong>{p.product?.product_name || '—'}</strong></td>
                      <td>{p.quantity}</td>
                      <td>{new Date(p.production_date).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge--${statusCfg.class}`}>
                          {statusCfg.label}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          {statusCfg.next && (
                            <button
                              className={`btn btn--${STATUS_CONFIG[statusCfg.next].class} btn--sm`}
                              onClick={() => handleStatusChange(p.id, statusCfg.next)}
                            >
                              ➤ {statusCfg.nextLabel}
                            </button>
                          )}
                          {p.status !== 'completed' && (
                            <button className="btn btn--danger btn--sm" onClick={() => handleDelete(p.id)}>🗑</button>
                          )}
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
    </div>
  );
}
