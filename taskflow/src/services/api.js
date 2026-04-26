import axios from 'axios'

const BASE_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
}

export const boardsAPI = {
  getAll: () => api.get('/boards'),
  getOne: (id) => api.get(`/boards/${id}`),
  create: (data) => api.post('/boards', data),
  update: (id, data) => api.put(`/boards/${id}`, data),
  delete: (id) => api.delete(`/boards/${id}`),
}

export const tasksAPI = {
  getByBoard: (boardId) => api.get(`/boards/${boardId}/tasks`),
  create: (boardId, data) => api.post(`/boards/${boardId}/tasks`, data),
  update: (boardId, taskId, data) =>
    api.put(`/boards/${boardId}/tasks/${taskId}`, data),
  delete: (boardId, taskId) =>
    api.delete(`/boards/${boardId}/tasks/${taskId}`),
  reorder: (boardId, data) =>
    api.post(`/boards/${boardId}/tasks/reorder`, data),
}

export default api
