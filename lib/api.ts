import axios from 'axios';

// Use local Next.js API routes
const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/api/auth/register', data),
  getMe: () => api.get('/api/auth/me'),
};

// Users API (for general use)
export const usersAPI = {
  getAll: () => api.get('/api/users'),
  getById: (id: number) => api.get(`/api/users/${id}`),
  delete: (id: number) => api.delete(`/api/users/${id}`),
  getStats: () => api.get('/api/users/stats/count'),
  getManagers: () => api.get('/api/users/managers'),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboard: () => api.get('/api/admin/dashboard'),
  // Users
  getUsers: () => api.get('/api/admin/users'),
  createUser: (data: { name: string; email: string; password: string; role: string; manager_id?: number }) =>
    api.post('/api/admin/users', data),
  updateUser: (id: number, data: { role?: string; manager_id?: number | null; name?: string }) =>
    api.put(`/api/admin/users/${id}`, data),
  deleteUser: (id: number) => api.delete(`/api/admin/users/${id}`),
  // Manager assignment
  assignManager: (data: { userId: number; managerId: number | null }) =>
    api.put('/api/admin/assign-manager', data),
  // Leaves
  getAllLeaves: () => api.get('/api/admin/leaves'),
  updateLeaveStatus: (id: number, status: string) =>
    api.put(`/api/admin/leaves/${id}`, { status }),
};

// Manager API
export const managerAPI = {
  // Dashboard
  getDashboard: () => api.get('/api/manager/dashboard'),
  // Team
  getTeam: () => api.get('/api/manager/team'),
  // Leaves
  getTeamLeaves: () => api.get('/api/manager/leaves'),
  updateLeaveStatus: (id: number, status: string) =>
    api.put(`/api/manager/leaves/${id}`, { status }),
};

// Leaves API (for employees)
export const leavesAPI = {
  apply: (data: { type: string; start_date: string; end_date: string; reason: string }) =>
    api.post('/api/leaves', data),
  getMyLeaves: () => api.get('/api/leaves'),
  getAllLeaves: () => api.get('/api/leaves/all'),
  updateStatus: (id: number, status: string) =>
    api.put(`/api/leaves/${id}`, { status }),
  cancel: (id: number) => api.delete(`/api/leaves/${id}`),
  getStats: () => api.get('/api/leaves/stats'),
};

export default api;
