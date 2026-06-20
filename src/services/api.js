import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('erp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('erp_token');
      localStorage.removeItem('erp_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ───────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) => API.post('/login', { email, password }),
  logout: () => API.post('/logout'),
  me: () => API.get('/me'),
  register: (data) => API.post('/register', data),
};

// ─── Products ───────────────────────────────────────────────────────────────────
export const productsAPI = {
  getAll: (params) => API.get('/products', { params }),
  getOne: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
  lowStock: () => API.get('/products/low-stock'),
  adjustStock: (id, data) => API.post(`/products/${id}/adjust-stock`, data),
};

// ─── Productions ────────────────────────────────────────────────────────────────
export const productionsAPI = {
  getAll: (params) => API.get('/productions', { params }),
  getOne: (id) => API.get(`/productions/${id}`),
  create: (data) => API.post('/productions', data),
  update: (id, data) => API.put(`/productions/${id}`, data),
  delete: (id) => API.delete(`/productions/${id}`),
  updateStatus: (id, status) => API.patch(`/productions/${id}/status`, { status }),
};

// ─── Suppliers ──────────────────────────────────────────────────────────────────
export const suppliersAPI = {
  getAll: (params) => API.get('/suppliers', { params }),
  getOne: (id) => API.get(`/suppliers/${id}`),
  create: (data) => API.post('/suppliers', data),
  update: (id, data) => API.put(`/suppliers/${id}`, data),
  delete: (id) => API.delete(`/suppliers/${id}`),
};

// ─── Purchase Orders ────────────────────────────────────────────────────────────
export const purchaseOrdersAPI = {
  getAll: (params) => API.get('/purchase-orders', { params }),
  getOne: (id) => API.get(`/purchase-orders/${id}`),
  create: (data) => API.post('/purchase-orders', data),
  delete: (id) => API.delete(`/purchase-orders/${id}`),
  receive: (id) => API.patch(`/purchase-orders/${id}/receive`),
  cancel: (id) => API.patch(`/purchase-orders/${id}/cancel`),
};

// ─── Sales ──────────────────────────────────────────────────────────────────────
export const salesAPI = {
  getAll: (params) => API.get('/sales', { params }),
  getOne: (id) => API.get(`/sales/${id}`),
  create: (data) => API.post('/sales', data),
};

// ─── Transactions ───────────────────────────────────────────────────────────────
export const transactionsAPI = {
  getAll: (params) => API.get('/transactions', { params }),
  getOne: (id) => API.get(`/transactions/${id}`),
  create: (data) => API.post('/transactions', data),
  summary: (params) => API.get('/transactions/summary', { params }),
};

// ─── Dashboard ──────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  summary: () => API.get('/dashboard'),
};

// ─── Users ──────────────────────────────────────────────────────────────────────
export const usersAPI = {
  getAll: () => API.get('/users'),
  getOne: (id) => API.get(`/users/${id}`),
  create: (data) => API.post('/users', data),
  update: (id, data) => API.put(`/users/${id}`, data),
  updateRole: (id, role) => API.patch(`/users/${id}/role`, { role }),
  delete: (id) => API.delete(`/users/${id}`),
};

export default API;
