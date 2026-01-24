import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const tokens = useAuthStore.getState().tokens
    if (tokens?.access_token) {
      config.headers.Authorization = `Bearer ${tokens.access_token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  }
)

export default api

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: {
    email: string
    password: string
    first_name: string
    last_name: string
    role: 'worker' | 'employer'
    company_name?: string
  }) => api.post('/auth/register', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', null, { params: { refresh_token: refreshToken } }),
}

// Users API
export const usersApi = {
  getMe: () => api.get('/users/me'),
  updateMe: (data: Partial<{
    first_name: string
    last_name: string
    phone: string
    telegram: string
    max_nickname: string
    city: string
  }>) => api.put('/users/me', data),
  getUser: (id: number) => api.get(`/users/${id}`),
}

// Resumes API
export const resumesApi = {
  getMyResume: () => api.get('/resumes/me'),
  createResume: (data: object) => api.post('/resumes/', data),
  updateResume: (data: object) => api.put('/resumes/me', data),
  getResumes: (skip = 0, limit = 20) =>
    api.get('/resumes/', { params: { skip, limit } }),
  getResume: (id: number) => api.get(`/resumes/${id}`),
}

// Vacancies API
export const vacanciesApi = {
  getMyVacancies: () => api.get('/vacancies/my'),
  createVacancy: (data: object) => api.post('/vacancies/', data),
  updateVacancy: (id: number, data: object) => api.put(`/vacancies/${id}`, data),
  deleteVacancy: (id: number) => api.delete(`/vacancies/${id}`),
  getVacancies: (params?: { skip?: number; limit?: number; city?: string; employment_type?: string }) =>
    api.get('/vacancies/', { params }),
  getVacancy: (id: number) => api.get(`/vacancies/${id}`),
}

// Matches API
export const matchesApi = {
  createMatch: (data: { receiver_id: number; vacancy_id?: number; resume_id?: number }) =>
    api.post('/matches/', data),
  getMyMatches: (status?: string) =>
    api.get('/matches/', { params: status ? { status } : undefined }),
  getPendingMatches: () => api.get('/matches/pending'),
  respondToMatch: (id: number, action: 'accepted' | 'rejected') =>
    api.put(`/matches/${id}`, { action }),
}

// Messages API
export const messagesApi = {
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (id: number) => api.get(`/messages/conversations/${id}`),
  sendMessage: (conversationId: number, content: string) =>
    api.post(`/messages/conversations/${conversationId}`, { content }),
  markAsRead: (conversationId: number) =>
    api.put(`/messages/read/${conversationId}`),
}
