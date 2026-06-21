import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import LoginPage from './pages/LoginPage';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import StockControl from './pages/StockControl';
import ProductionTracker from './pages/ProductionTracker';
import PurchasingPanel from './pages/PurchasingPanel';
import SalesPanel from './pages/SalesPanel';
import AccountantLedger from './pages/AccountantLedger';
import AdminPanel from './pages/AdminPanel';
import LandingPage from './pages/LandingPage';
import './App.css';

const ROLE_HOME = {
  admin: '/dashboard',
  managing_director: '/dashboard',
  inventory_officer: '/stock',
  production_manager: '/production',
  purchasing_manager: '/purchasing',
  sales_officer: '/sales',
  accountant: '/ledger',
};

function RoleRedirect() {
  const { user } = useAuth();
  const home = ROLE_HOME[user?.role] || '/dashboard';
  return <Navigate to={home} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected — Dashboard Layout */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin', 'managing_director']}>
              <ExecutiveDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock"
          element={
            <ProtectedRoute allowedRoles={['admin', 'inventory_officer']}>
              <StockControl />
            </ProtectedRoute>
          }
        />
        <Route
          path="/production"
          element={
            <ProtectedRoute allowedRoles={['admin', 'production_manager']}>
              <ProductionTracker />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchasing"
          element={
            <ProtectedRoute allowedRoles={['admin', 'purchasing_manager']}>
              <PurchasingPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sales"
          element={
            <ProtectedRoute allowedRoles={['admin', 'sales_officer']}>
              <SalesPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ledger"
          element={
            <ProtectedRoute allowedRoles={['admin', 'accountant']}>
              <AccountantLedger />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
