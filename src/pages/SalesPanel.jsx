import { useState, useEffect } from 'react';
import { salesAPI, productsAPI } from '../services/api';

export default function SalesPanel() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    customer_name: '',
    items: [{ product_id: '', quantity: 1, unit_price: '' }],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [salesRes, prodRes] = await Promise.all([
        salesAPI.getAll(),
        productsAPI.getAll(),
      ]);
      setSales(salesRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { product_id: '', quantity: 1, unit_price: '' }] });
  };

  const removeItem = (index) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items });
  };

  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };

    // Auto-fill unit price when product is selected
    if (field === 'product_id') {
      const product = products.find((p) => p.id === parseInt(value));
      if (product) {
        items[index].unit_price = product.price;
      }
    }

    setForm({ ...form, items });
  };

  const total = form.items.reduce(
    (sum, item) => sum + item.quantity * (parseFloat(item.unit_price) || 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await salesAPI.create(form);
      setSuccess('Sale completed! Stock & transactions updated.');
      setShowForm(false);
      setForm({ customer_name: '', items: [{ product_id: '', quantity: 1, unit_price: '' }] });
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>💰 Sales</h1>
          <p className="subtitle">Create sales orders and track revenue</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Sale'}
        </button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      {/* POS-style Sale Form */}
      {showForm && (
        <div className="card card--form card--pos slide-down">
          <h3>📝 New Sale Order</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer Name (optional)</label>
              <input
                type="text"
                placeholder="Walk-in Customer"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              />
            </div>

            <h4>Items</h4>
            {form.items.map((item, idx) => {
              const selectedProduct = products.find((p) => p.id === parseInt(item.product_id));
              return (
                <div key={idx} className="form-row form-row--items">
                  <div className="form-group">
                    <label>Product</label>
                    <select value={item.product_id} onChange={(e) => updateItem(idx, 'product_id', e.target.value)} required>
                      <option value="">Select product...</option>
                      {products.filter((p) => p.quantity > 0).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.product_name} (Stock: {p.quantity})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group form-group--sm">
                    <label>Qty</label>
                    <input
                      type="number"
                      min="1"
                      max={selectedProduct?.quantity || 9999}
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 1)}
                      required
                    />
                  </div>
                  <div className="form-group form-group--sm">
                    <label>Unit Price</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unit_price}
                      onChange={(e) => updateItem(idx, 'unit_price', e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group form-group--sm">
                    <label>Subtotal</label>
                    <div className="subtotal">Rs. {(item.quantity * (parseFloat(item.unit_price) || 0)).toLocaleString()}</div>
                  </div>
                  {form.items.length > 1 && (
                    <button type="button" className="btn btn--danger btn--sm" onClick={() => removeItem(idx)}>✕</button>
                  )}
                </div>
              );
            })}
            <button type="button" className="btn btn--ghost" onClick={addItem}>+ Add Item</button>

            <div className="pos-total">
              <span>Grand Total</span>
              <span className="pos-total-value">Rs. {total.toLocaleString()}</span>
            </div>

            <button type="submit" className="btn btn--primary btn--full">Complete Sale</button>
          </form>
        </div>
      )}

      {/* Sales History */}
      <div className="card">
        <h3>Sales History</h3>
        {loading ? (
          <div className="loading">Loading sales...</div>
        ) : sales.length === 0 ? (
          <div className="empty-state">No sales recorded yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Sale #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td><code>SALE-{s.id}</code></td>
                    <td>{s.customer_name || 'Walk-in'}</td>
                    <td>{s.items?.length || 0} items</td>
                    <td className="text-success"><strong>Rs. {Number(s.total_amount).toLocaleString()}</strong></td>
                    <td><span className="badge badge--success">{s.status}</span></td>
                    <td>{new Date(s.created_at).toLocaleDateString()}</td>
                    <td>{s.user?.name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
