import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';

export default function ExecutiveDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const { data: summary } = await dashboardAPI.summary();
      setData(summary);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page"><div className="loading">Loading dashboard...</div></div>;
  if (!data) return <div className="page"><div className="alert alert--error">Failed to load dashboard data.</div></div>;

  const { financial, inventory, production, sales, purchasing, recent_transactions } = data;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>📊 Executive Dashboard</h1>
          <p className="subtitle">High-level business overview</p>
        </div>
        <button className="btn btn--ghost" onClick={loadDashboard}>🔄 Refresh</button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-card--revenue">
          <div className="kpi-icon">💰</div>
          <div className="kpi-data">
            <span className="kpi-value">Rs. {Number(financial.total_income).toLocaleString()}</span>
            <span className="kpi-label">Total Revenue</span>
          </div>
        </div>

        <div className="kpi-card kpi-card--expense">
          <div className="kpi-icon">📉</div>
          <div className="kpi-data">
            <span className="kpi-value">Rs. {Number(financial.total_expenses).toLocaleString()}</span>
            <span className="kpi-label">Total Expenses</span>
          </div>
        </div>

        <div className="kpi-card kpi-card--profit">
          <div className="kpi-icon">{financial.net_profit >= 0 ? '📈' : '⚠️'}</div>
          <div className="kpi-data">
            <span className={`kpi-value ${financial.net_profit >= 0 ? 'text-success' : 'text-danger'}`}>
              Rs. {Number(financial.net_profit).toLocaleString()}
            </span>
            <span className="kpi-label">Net Profit</span>
          </div>
        </div>

        <div className="kpi-card kpi-card--alert">
          <div className="kpi-icon">🔔</div>
          <div className="kpi-data">
            <span className={`kpi-value ${inventory.low_stock_count > 0 ? 'text-danger' : 'text-success'}`}>
              {inventory.low_stock_count}
            </span>
            <span className="kpi-label">Low Stock Alerts</span>
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid--2">
        {/* Production Status */}
        <div className="card">
          <h3>🏭 Production Status</h3>
          <div className="stat-bars">
            <div className="stat-row">
              <span className="stat-label">Pending</span>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill stat-bar--warning"
                  style={{
                    width: `${
                      production.pending + production.in_progress + production.completed > 0
                        ? (production.pending / (production.pending + production.in_progress + production.completed)) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
              <span className="stat-count">{production.pending}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">In Progress</span>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill stat-bar--info"
                  style={{
                    width: `${
                      production.pending + production.in_progress + production.completed > 0
                        ? (production.in_progress / (production.pending + production.in_progress + production.completed)) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
              <span className="stat-count">{production.in_progress}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Completed</span>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill stat-bar--success"
                  style={{
                    width: `${
                      production.pending + production.in_progress + production.completed > 0
                        ? (production.completed / (production.pending + production.in_progress + production.completed)) * 100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
              <span className="stat-count">{production.completed}</span>
            </div>
          </div>

          <div className="card-footer-stats">
            <div><strong>{sales.total_sales}</strong> Total Sales</div>
            <div><strong>{purchasing.pending_orders}</strong> Pending POs</div>
            <div><strong>{inventory.total_products}</strong> Products</div>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="card">
          <h3>⚠️ Low Stock Warnings</h3>
          {inventory.low_stock_products.length === 0 ? (
            <div className="empty-state">All stock levels are healthy!</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Current</th>
                    <th>Minimum</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.low_stock_products.map((p) => (
                    <tr key={p.id} className="row-danger">
                      <td>{p.product_name}</td>
                      <td><code>{p.sku}</code></td>
                      <td className="text-danger"><strong>{p.quantity}</strong></td>
                      <td>{p.min_stock_level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3>📝 Recent Transactions</h3>
        {recent_transactions.length === 0 ? (
          <div className="empty-state">No transactions yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Reference</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {recent_transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{new Date(t.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge--${t.type === 'income' ? 'success' : 'danger'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className={t.type === 'income' ? 'text-success' : 'text-danger'}>
                      Rs. {Number(t.amount).toLocaleString()}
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
