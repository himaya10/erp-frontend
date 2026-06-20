import { useState, useEffect } from 'react';
import { suppliersAPI, purchaseOrdersAPI, productsAPI } from '../services/api';

export default function PurchasingPanel() {
  const [tab, setTab] = useState('orders');
  const [suppliers, setSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Supplier form
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [supplierForm, setSupplierForm] = useState({
    supplier_name: '', contact_person: '', phone: '', email: '', address: '',
  });

  // PO form
  const [showPOForm, setShowPOForm] = useState(false);
  const [poForm, setPOForm] = useState({ supplier_id: '', items: [{ product_id: '', quantity: 1, unit_price: '' }] });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [supRes, ordRes, prodRes] = await Promise.all([
        suppliersAPI.getAll(),
        purchaseOrdersAPI.getAll(),
        productsAPI.getAll(),
      ]);
      setSuppliers(supRes.data);
      setOrders(ordRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    try {
      await suppliersAPI.create(supplierForm);
      setSuccess('Supplier added!');
      setShowSupplierForm(false);
      setSupplierForm({ supplier_name: '', contact_person: '', phone: '', email: '', address: '' });
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add supplier.');
    }
  };

  const handleDeleteSupplier = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    try {
      await suppliersAPI.delete(id);
      loadData();
      setSuccess('Supplier deleted.');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError('Failed to delete supplier.');
    }
  };

  const addPOItem = () => {
    setPOForm({ ...poForm, items: [...poForm.items, { product_id: '', quantity: 1, unit_price: '' }] });
  };

  const removePOItem = (index) => {
    const items = poForm.items.filter((_, i) => i !== index);
    setPOForm({ ...poForm, items });
  };

  const updatePOItem = (index, field, value) => {
    const items = [...poForm.items];
    items[index] = { ...items[index], [field]: value };
    setPOForm({ ...poForm, items });
  };

  const poTotal = poForm.items.reduce((sum, item) => sum + (item.quantity * (parseFloat(item.unit_price) || 0)), 0);

  const handleCreatePO = async (e) => {
    e.preventDefault();
    try {
      await purchaseOrdersAPI.create(poForm);
      setSuccess('Purchase Order created!');
      setShowPOForm(false);
      setPOForm({ supplier_id: '', items: [{ product_id: '', quantity: 1, unit_price: '' }] });
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create PO.');
    }
  };

  const handleReceive = async (id) => {
    if (!confirm('Mark this order as received? This will update inventory and create an expense transaction.')) return;
    try {
      await purchaseOrdersAPI.receive(id);
      setSuccess('PO received! Inventory & transactions updated.');
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to receive PO.');
    }
  };

  const handleCancelPO = async (id) => {
    if (!confirm('Cancel this purchase order?')) return;
    try {
      await purchaseOrdersAPI.cancel(id);
      loadData();
      setSuccess('PO cancelled.');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel PO.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>🛒 Purchasing</h1>
          <p className="subtitle">Manage suppliers and purchase orders</p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <div className="filter-tabs">
        <button className={`tab ${tab === 'orders' ? 'tab--active' : ''}`} onClick={() => setTab('orders')}>Purchase Orders</button>
        <button className={`tab ${tab === 'suppliers' ? 'tab--active' : ''}`} onClick={() => setTab('suppliers')}>Suppliers</button>
      </div>

      {/* ─── Purchase Orders Tab ─── */}
      {tab === 'orders' && (
        <>
          <div className="section-header">
            <button className="btn btn--primary" onClick={() => setShowPOForm(!showPOForm)}>
              {showPOForm ? '✕ Cancel' : '+ New Purchase Order'}
            </button>
          </div>

          {showPOForm && (
            <div className="card card--form slide-down">
              <h3>Create Purchase Order</h3>
              <form onSubmit={handleCreatePO}>
                <div className="form-group">
                  <label>Supplier</label>
                  <select value={poForm.supplier_id} onChange={(e) => setPOForm({ ...poForm, supplier_id: e.target.value })} required>
                    <option value="">Select supplier...</option>
                    {suppliers.map((s) => <option key={s.id} value={s.id}>{s.supplier_name}</option>)}
                  </select>
                </div>

                <h4>Line Items</h4>
                {poForm.items.map((item, idx) => (
                  <div key={idx} className="form-row form-row--items">
                    <div className="form-group">
                      <label>Product</label>
                      <select value={item.product_id} onChange={(e) => updatePOItem(idx, 'product_id', e.target.value)} required>
                        <option value="">Select product...</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.product_name}</option>)}
                      </select>
                    </div>
                    <div className="form-group form-group--sm">
                      <label>Qty</label>
                      <input type="number" min="1" value={item.quantity} onChange={(e) => updatePOItem(idx, 'quantity', parseInt(e.target.value) || 1)} required />
                    </div>
                    <div className="form-group form-group--sm">
                      <label>Unit Price</label>
                      <input type="number" step="0.01" min="0" value={item.unit_price} onChange={(e) => updatePOItem(idx, 'unit_price', e.target.value)} required />
                    </div>
                    {poForm.items.length > 1 && (
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => removePOItem(idx)}>✕</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn--ghost" onClick={addPOItem}>+ Add Item</button>

                <div className="po-total">
                  <strong>Total: Rs. {poTotal.toLocaleString()}</strong>
                </div>

                <button type="submit" className="btn btn--primary">Create Purchase Order</button>
              </form>
            </div>
          )}

          <div className="card">
            {loading ? (
              <div className="loading">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="empty-state">No purchase orders yet.</div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>PO #</th>
                      <th>Supplier</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><code>PO-{o.id}</code></td>
                        <td>{o.supplier?.supplier_name || '—'}</td>
                        <td>{o.items?.length || 0} items</td>
                        <td>Rs. {Number(o.total_cost).toLocaleString()}</td>
                        <td>
                          <span className={`badge badge--${o.status === 'received' ? 'success' : o.status === 'cancelled' ? 'danger' : 'warning'}`}>
                            {o.status}
                          </span>
                        </td>
                        <td>{new Date(o.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="action-btns">
                            {o.status === 'pending' && (
                              <>
                                <button className="btn btn--success btn--sm" onClick={() => handleReceive(o.id)}>✓ Receive</button>
                                <button className="btn btn--danger btn--sm" onClick={() => handleCancelPO(o.id)}>Cancel</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ─── Suppliers Tab ─── */}
      {tab === 'suppliers' && (
        <>
          <div className="section-header">
            <button className="btn btn--primary" onClick={() => setShowSupplierForm(!showSupplierForm)}>
              {showSupplierForm ? '✕ Cancel' : '+ Add Supplier'}
            </button>
          </div>

          {showSupplierForm && (
            <div className="card card--form slide-down">
              <h3>Add Supplier</h3>
              <form onSubmit={handleCreateSupplier} className="inline-form">
                <div className="form-row">
                  <div className="form-group"><label>Name</label><input type="text" value={supplierForm.supplier_name} onChange={(e) => setSupplierForm({ ...supplierForm, supplier_name: e.target.value })} required /></div>
                  <div className="form-group"><label>Contact Person</label><input type="text" value={supplierForm.contact_person} onChange={(e) => setSupplierForm({ ...supplierForm, contact_person: e.target.value })} /></div>
                  <div className="form-group"><label>Phone</label><input type="text" value={supplierForm.phone} onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })} required /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={supplierForm.email} onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })} /></div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea value={supplierForm.address} onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })} rows={2}></textarea>
                </div>
                <button type="submit" className="btn btn--primary">Add Supplier</button>
              </form>
            </div>
          )}

          <div className="card">
            {loading ? (
              <div className="loading">Loading suppliers...</div>
            ) : suppliers.length === 0 ? (
              <div className="empty-state">No suppliers added yet.</div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Contact</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Orders</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliers.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.supplier_name}</strong></td>
                        <td>{s.contact_person || '—'}</td>
                        <td>{s.phone}</td>
                        <td>{s.email || '—'}</td>
                        <td>{s.purchase_orders_count ?? '—'}</td>
                        <td>
                          <button className="btn btn--danger btn--sm" onClick={() => handleDeleteSupplier(s.id)}>🗑 Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
