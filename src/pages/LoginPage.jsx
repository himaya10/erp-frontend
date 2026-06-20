import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
  admin: '/dashboard',
  managing_director: '/dashboard',
  inventory_officer: '/stock',
  production_manager: '/production',
  purchasing_manager: '/purchasing',
  sales_officer: '/sales',
  accountant: '/ledger',
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(email, password);
    if (result.success) {
      const userData = JSON.parse(localStorage.getItem('erp_user'));
      const homePath = ROLE_HOME[userData?.role] || '/dashboard';
      navigate(homePath);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      {/* Animated background orbs */}
      <div className="bg-orb bg-orb--1"></div>
      <div className="bg-orb bg-orb--2"></div>
      <div className="bg-orb bg-orb--3"></div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">⚡</div>
          <h1>ERP Lite</h1>
          <p>Inventory & Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="alert alert--error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="admin@erp.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? (
              <span className="spinner"></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="demo-hint">Demo Accounts (password: <code>password123</code>)</p>
          <div className="demo-accounts">
            <span>admin@erp.com</span>
            <span>director@erp.com</span>
            <span>inventory@erp.com</span>
            <span>production@erp.com</span>
            <span>purchasing@erp.com</span>
            <span>sales@erp.com</span>
            <span>accountant@erp.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
