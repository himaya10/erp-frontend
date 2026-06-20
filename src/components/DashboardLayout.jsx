import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  {
    label: 'Executive Dashboard',
    path: '/dashboard',
    icon: '📊',
    roles: ['admin', 'managing_director'],
  },
  {
    label: 'Stock Control',
    path: '/stock',
    icon: '📦',
    roles: ['admin', 'inventory_officer'],
  },
  {
    label: 'Production',
    path: '/production',
    icon: '🏭',
    roles: ['admin', 'production_manager'],
  },
  {
    label: 'Purchasing',
    path: '/purchasing',
    icon: '🛒',
    roles: ['admin', 'purchasing_manager'],
  },
  {
    label: 'Sales',
    path: '/sales',
    icon: '💰',
    roles: ['admin', 'sales_officer'],
  },
  {
    label: 'Ledger',
    path: '/ledger',
    icon: '📒',
    roles: ['admin', 'accountant'],
  },
  {
    label: 'User Management',
    path: '/users',
    icon: '👥',
    roles: ['admin'],
  },
];

const ROLE_LABELS = {
  admin: 'Admin',
  managing_director: 'Managing Director',
  inventory_officer: 'Inventory Officer',
  production_manager: 'Production Manager',
  purchasing_manager: 'Purchasing Manager',
  sales_officer: 'Sales Officer',
  accountant: 'Accountant',
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user?.role)
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">ERP Lite</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item--active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{ROLE_LABELS[user?.role]}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
