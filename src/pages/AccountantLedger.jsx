import { useState, useEffect } from 'react';
import { transactionsAPI } from '../services/api';

export default function AccountantLedger() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ total_income: 0, total_expenses: 0, net_profit: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'income', amount: '', reference_id: '' });

  useEffect(() => {
    loadData();
  }, [filter, fromDate, toDate]);

  const loadData = async () => {
    try {
      const params = {};
      if (filter) params.type = filter;
      if (fromDate) params.from_date = fromDate;
      if (toDate) params.to_date = toDate;

      const [txRes, sumRes] = await Promise.all([
        transactionsAPI.getAll(params),
        transactionsAPI.summary(params),
      ]);
      setTransactions(txRes.data);
      setSummary(sumRes.data);
    } catch (err) {
      setError('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await transactionsAPI.create(form);
      setSuccess('Transaction recorded!');
      setShowForm(false);
      setForm({ type: 'income', amount: '', reference_id: '' });
      loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create transaction.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>📒 Financial Ledger</h1>
          <p className="subtitle">Track income, expenses, and financial health</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Manual Entry'}
        </button>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      {/* Summary Cards */}
      <div className="kpi-grid kpi-grid--3">
        <div className="kpi-card kpi-card--revenue">
          <div className="kpi-icon">💰</div>
          <div className="kpi-data">
            <span className="kpi-value text-success">Rs. {Number(summary.total_income).toLocaleString()}</span>
            <span className="kpi-label">Total Income</span>
          </div>
        </div>
        <div className="kpi-card kpi-card--expense">
          <div className="kpi-icon">📉</div>
          <div className="kpi-data">
            <span className="kpi-value text-danger">Rs. {Number(summary.total_expenses).toLocaleString()}</span>
            <span className="kpi-label">Total Expenses</span>
          </div>
        </div>
        <div className="kpi-card kpi-card--profit">
          <div className="kpi-icon">{summary.net_profit >= 0 ? '📈' : '⚠️'}</div>
          <div className="kpi-data">
            <span className={`kpi-value ${summary.net_profit >= 0 ? 'text-success' : 'text-danger'}`}>
              Rs. {Number(summary.net_profit).toLocaleString()}
            </span>
            <span className="kpi-label">Net {summary.net_profit >= 0 ? 'Profit' : 'Loss'}</span>
          </div>
        </div>
      </div>

      {/* Manual Entry Form */}
      {showForm && (
        <div className="card card--form slide-down">
          <h3>Manual Transaction Entry</h3>
          <form onSubmit={handleCreate} className="inline-form">
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="form-group">
                <label>Amount (Rs.)</label>
                <input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Reference (optional)</label>
                <input type="text" placeholder="e.g. INV-001" value={form.reference_id} onChange={(e) => setForm({ ...form, reference_id: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn--primary">Record Transaction</button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="card card--filters">
        <div className="filter-row">
          <div className="filter-tabs">
            <button className={`tab ${filter === '' ? 'tab--active' : ''}`} onClick={() => setFilter('')}>All</button>
            <button className={`tab ${filter === 'income' ? 'tab--active' : ''}`} onClick={() => setFilter('income')}>Income</button>
            <button className={`tab ${filter === 'expense' ? 'tab--active' : ''}`} onClick={() => setFilter('expense')}>Expense</button>
          </div>
          <div className="date-filters">
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} placeholder="From" />
            <span>to</span>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} placeholder="To" />
            {(fromDate || toDate) && (
              <button className="btn btn--ghost btn--sm" onClick={() => { setFromDate(''); setToDate(''); }}>Clear</button>
            )}
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card">
        {loading ? (
          <div className="loading">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">No transactions found.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Reference</th>
                  <th>Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td><code>{t.id}</code></td>
                    <td>{new Date(t.created_at).toLocaleString()}</td>
                    <td>
                      <span className={`badge badge--${t.type === 'income' ? 'success' : 'danger'}`}>
                        {t.type === 'income' ? '↑ Income' : '↓ Expense'}
                      </span>
                    </td>
                    <td className={t.type === 'income' ? 'text-success' : 'text-danger'}>
                      <strong>{t.type === 'income' ? '+' : '-'} Rs. {Number(t.amount).toLocaleString()}</strong>
                    </td>
                    <td><code>{t.reference_id || '—'}</code></td>
                    <td>{t.user?.name || '—'}</td>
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
