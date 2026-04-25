import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// ── Request interceptor — attach token ─────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor — handle auth errors ──────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login') ||
                          error.config?.url?.includes('/auth/register')
      if (!isAuthRoute) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ── Auth ───────────────────────────────────────────────────────────────────
export const authAPI = {
  register:               (data) => api.post('/auth/register', data),
  login:                  (data) => api.post('/auth/login', data),
  getMe:                  ()     => api.get('/auth/me'),
  updateProfile:          (data) => api.put('/auth/profile', data),
  changePassword:         (data) => api.put('/auth/change-password', data),
  getNotifications:       ()     => api.get('/auth/notifications'),
  markNotificationRead:   (id)   => api.put(`/auth/notifications/${id}/read`),
  markAllRead:            ()     => api.put('/auth/notifications/read-all'),
}

// ── Documents ──────────────────────────────────────────────────────────────
export const documentAPI = {
  getAll:      (params)           => api.get('/documents', { params }),
  getOne:      (id)               => api.get(`/documents/${id}`),
  update:      (id, data)         => api.put(`/documents/${id}`, data),
  delete:      (id)               => api.delete(`/documents/${id}`),
  trackDownload: (id)             => api.post(`/documents/${id}/download`),
  getMyUploads:  (params)         => api.get('/documents/my-uploads', { params }),
  getRecommendations: ()          => api.get('/documents/recommendations'),
  getTrending:        ()          => api.get('/documents/trending'),

  upload: (formData) =>
    api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  uploadWithProgress: (formData, onProgress) =>
    api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total))
        }
      },
    }),
}

// ── Categories ─────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll:  ()          => api.get('/categories'),
  create:  (data)      => api.post('/categories', data),
  update:  (id, data)  => api.put(`/categories/${id}`, data),
  delete:  (id)        => api.delete(`/categories/${id}`),
}

// ── Bookmarks ──────────────────────────────────────────────────────────────
export const bookmarkAPI = {
  toggle: (documentId) => api.post('/bookmarks/toggle', { documentId }),
  getAll: (params)     => api.get('/bookmarks', { params }),
}

// ── Analytics ──────────────────────────────────────────────────────────────
export const analyticsAPI = {
  getTrendingTopics: () => api.get('/analytics/trending-topics'),
}

// ── Admin ──────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:       ()              => api.get('/admin/stats'),
  getPendingDocs: (params)        => api.get('/admin/documents/pending', { params }),
  approveDoc:     (id)            => api.put(`/admin/documents/${id}/approve`),
  rejectDoc:      (id, reason)    => api.put(`/admin/documents/${id}/reject`, { reason }),
  getUsers:       (params)        => api.get('/admin/users', { params }),
  updateUser:     (id, data)      => api.put(`/admin/users/${id}`, data),
  deleteUser:     (id)            => api.delete(`/admin/users/${id}`),
}

// ── Users ──────────────────────────────────────────────────────────────────
export const userAPI = {
  getHistory: () => api.get('/users/history'),
}

export default api
