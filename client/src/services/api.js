import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach Auth Token if saved
api.interceptors.request.use(config => {
  const token = localStorage.getItem('inventory_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

export const authAPI = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  logout: () => api.post('/api/auth/logout'),
  getMe: () => api.get('/api/auth/me')
};

export const productsAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`)
};

export const aiAPI = {
  predictRestock: (featureData) => api.post('/ai/predict', featureData),
  getForecast: () => api.get('/forecast')
};

export const dashboardAPI = {
  getDashboardData: () => api.get('/dashboard'),
  getAnalytics: () => api.get('/analytics'),
  getNotifications: () => api.get('/api/notifications'),
  getActivityLogs: () => api.get('/api/activity')
};

export const inventoryAPI = {
  stockIn: (data) => api.post('/api/inventory/stock-in', data),
  stockOut: (data) => api.post('/api/inventory/stock-out', data),
  getLogs: () => api.get('/api/inventory/logs')
};

export const reportsAPI = {
  getReportPDFUrl: (type = 'inventory') => `${API_BASE_URL}/reports/pdf?type=${type}`
};

export default api;
