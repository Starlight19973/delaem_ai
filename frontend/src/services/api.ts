import axios, { AxiosError } from 'axios'
import { useAuthStore } from '../store/authStore'
import type {
  User, Resume, ResumeCreate, ApiError,
  Gender, Schedule, RelocationReadiness, BusinessTripReadiness,
  ConversationListItem, ConversationDetail, Message,
  SwipeFeedItem, SwipeLikeResponse,
  Vacancy, VacancyCreate, VacancyUpdate,
} from '../types'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - добавляем токен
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

// Response interceptor - обработка ошибок
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    // Формируем понятное сообщение об ошибке
    const message = error.response?.data?.detail || 'Произошла ошибка. Попробуйте позже.'
    return Promise.reject({
      message,
      status: error.response?.status,
      original: error
    })
  }
)

export default api

// Типы для обновления пользователя
interface UserUpdateData {
  first_name?: string
  last_name?: string
  middle_name?: string
  phone?: string
  telegram?: string
  max_nickname?: string
  city?: string
  birth_date?: string
  gender?: Gender
  avatar_url?: string
  company_name?: string
  company_description?: string
  company_website?: string
}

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
  getMe: () => api.get<User>('/users/me'),

  updateMe: (data: UserUpdateData) => api.put<User>('/users/me', data),

  getUser: (id: number) => api.get<User>(`/users/${id}`),
}

// Resumes API
export const resumesApi = {
  getMyResume: () => api.get<Resume>('/resumes/me'),

  createResume: (data: ResumeCreate) => api.post<Resume>('/resumes/', data),

  updateResume: (data: Partial<ResumeCreate>) => api.put<Resume>('/resumes/me', data),

  deleteResume: () => api.delete('/resumes/me'),

  getResumes: (params?: {
    skip?: number
    limit?: number
    city?: string
    employment_type?: string
  }) => api.get<Resume[]>('/resumes/', { params }),

  getResume: (id: number) => api.get<Resume>(`/resumes/${id}`),
}

// Vacancies API
export const vacanciesApi = {
  getMyVacancies: () => api.get<Vacancy[]>('/vacancies/my'),

  createVacancy: (data: VacancyCreate) => api.post<Vacancy>('/vacancies/', data),

  updateVacancy: (id: number, data: VacancyUpdate) => api.put<Vacancy>(`/vacancies/${id}`, data),

  deleteVacancy: (id: number) => api.delete(`/vacancies/${id}`),

  getVacancies: (params?: {
    skip?: number
    limit?: number
    city?: string
    employment_type?: string
  }) => api.get<Vacancy[]>('/vacancies/', { params }),

  getVacancy: (id: number) => api.get<Vacancy>(`/vacancies/${id}`),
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

// Swipe API
export const swipeApi = {
  getFeed: (params?: { skip?: number; limit?: number }) =>
    api.get<SwipeFeedItem[]>('/swipe/feed', { params }),

  like: (itemId: number) =>
    api.post<SwipeLikeResponse>('/swipe/like', { item_id: itemId }),

  skip: (itemId: number) =>
    api.post('/swipe/skip', { item_id: itemId }),
}

// Messages API
export const messagesApi = {
  getConversations: () => api.get<ConversationListItem[]>('/messages/conversations'),

  getConversation: (id: number) => api.get<ConversationDetail>(`/messages/conversations/${id}`),

  sendMessage: (conversationId: number, content: string) =>
    api.post<Message>(`/messages/conversations/${conversationId}`, { content }),

  markAsRead: (conversationId: number) =>
    api.put(`/messages/read/${conversationId}`),
}

// Справочники для UI
export const SCHEDULE_LABELS: Record<Schedule, string> = {
  full_day: 'Полный день',
  shift: 'Сменный график',
  flexible: 'Гибкий график',
  remote: 'Удалённая работа',
  fly_in_fly_out: 'Вахтовый метод',
}

export const RELOCATION_LABELS: Record<RelocationReadiness, string> = {
  not_ready: 'Не готов к переезду',
  ready: 'Готов к переезду',
  want_to_relocate: 'Хочу переехать',
}

export const BUSINESS_TRIP_LABELS: Record<BusinessTripReadiness, string> = {
  never: 'Не готов к командировкам',
  ready: 'Готов к командировкам',
  sometimes: 'Готов иногда',
}

export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  full_time: 'Полная занятость',
  part_time: 'Частичная занятость',
  project: 'Проектная работа',
  internship: 'Стажировка',
}

export const LANGUAGE_LEVEL_LABELS: Record<string, string> = {
  a1: 'A1 — Начальный',
  a2: 'A2 — Элементарный',
  b1: 'B1 — Средний',
  b2: 'B2 — Выше среднего',
  c1: 'C1 — Продвинутый',
  c2: 'C2 — Владение в совершенстве',
  native: 'Родной',
}

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Мужской',
  female: 'Женский',
}
