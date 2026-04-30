import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuth = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register')
      if (!isAuth) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register:             (data) => api.post('/auth/register', data),
  login:                (data) => api.post('/auth/login', data),
  getMe:                ()     => api.get('/auth/me'),
  updateProfile:        (data) => api.put('/auth/profile', data),
  changePassword:       (data) => api.put('/auth/change-password', data),
  getNotifications:     ()     => api.get('/auth/notifications'),
  markNotificationRead: (id)   => api.put(`/auth/notifications/${id}/read`),
  markAllRead:          ()     => api.put('/auth/notifications/read-all'),
}

export const documentAPI = {
  getAll:      (params) => api.get('/documents', { params }),
  getOne:      (id)     => api.get(`/documents/${id}`),
  update:      (id, data) => api.put(`/documents/${id}`, data),
  delete:      (id)     => api.delete(`/documents/${id}`),
  toggleHide:  (id)     => api.patch(`/documents/${id}/hide`),
  trackDownload: (id)   => api.post(`/documents/${id}/download`),
  getMyUploads:  (params) => api.get('/documents/my-uploads', { params }),
  getRecommendations: () => api.get('/documents/recommendations'),
  getTrending:   ()     => api.get('/documents/trending'),

  upload: (formData) =>
    api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),

  uploadWithProgress: (formData, onProgress) =>
    api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total))
      },
    }),
}

export const categoryAPI = {
  getAll:  ()         => api.get('/categories'),
  create:  (data)     => api.post('/categories', data),
  update:  (id, data) => api.put(`/categories/${id}`, data),
  delete:  (id)       => api.delete(`/categories/${id}`),
}

export const bookmarkAPI = {
  toggle: (documentId) => api.post('/bookmarks/toggle', { documentId }),
  getAll: (params)     => api.get('/bookmarks', { params }),
}

export const analyticsAPI = {
  getTrendingTopics: () => api.get('/analytics/trending-topics'),
}

export const adminAPI = {
  getStats:            ()             => api.get('/admin/stats'),
  getPendingDocs:      (params)       => api.get('/admin/documents/pending', { params }),
  approveDoc:          (id)           => api.put(`/admin/documents/${id}/approve`),
  rejectDoc:           (id, reason)   => api.put(`/admin/documents/${id}/reject`, { reason }),
  getUsers:            (params)       => api.get('/admin/users', { params }),
  updateUser:          (id, data)     => api.put(`/admin/users/${id}`, data),
  deleteUser:          (id)           => api.delete(`/admin/users/${id}`),
  getLecturerSubmissions: (params)    => api.get('/admin/lecturer/submissions', { params }),
}

export const userAPI = {
  getHistory: () => api.get('/users/history'),
}

// Anthropic AI helper — calls Claude directly for AI features
export const aiAPI = {
  chat: async (messages, systemPrompt) => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt || 'You are a helpful assistant for the CoICT Digital Repository.',
        messages,
      }),
    })
    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err.error?.message || `API error ${response.status}`)
    }
    const data = await response.json()
    return data.content?.[0]?.text || ''
  }
}


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  } else {
    delete config.headers.Authorization
  }

  return config
})

export default api
