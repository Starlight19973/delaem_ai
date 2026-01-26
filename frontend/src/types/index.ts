// Enums
export type UserRole = 'worker' | 'employer' | 'admin'
export type Gender = 'male' | 'female'
export type Schedule = 'full_day' | 'shift' | 'flexible' | 'remote' | 'fly_in_fly_out'
export type RelocationReadiness = 'not_ready' | 'ready' | 'want_to_relocate'
export type BusinessTripReadiness = 'never' | 'ready' | 'sometimes'
export type LanguageLevel = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2' | 'native'
export type EmploymentType = 'full_time' | 'part_time' | 'project' | 'internship'

// User
export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  middle_name?: string
  role: UserRole
  avatar_url?: string
  phone?: string
  telegram?: string
  max_nickname?: string
  city?: string
  birth_date?: string
  gender?: Gender
  company_name?: string
  company_description?: string
  company_website?: string
  is_active: boolean
  is_verified: boolean
  created_at: string
}

// Resume related
export interface Skill {
  id?: number
  name: string
  level?: string
}

export interface Language {
  id?: number
  name: string
  level: LanguageLevel
}

export interface Experience {
  id?: number
  company_name: string
  position: string
  description?: string
  start_date: string
  end_date?: string
  is_current: string
}

export interface Education {
  id?: number
  institution: string
  degree?: string
  field_of_study?: string
  start_year?: number
  end_year?: number
}

export interface Resume {
  id: number
  user_id: number
  title: string
  summary?: string
  desired_position?: string
  desired_salary_min?: number
  desired_salary_max?: number
  experience_years: number
  employment_type?: EmploymentType
  schedule?: Schedule
  relocation?: RelocationReadiness
  business_trips?: BusinessTripReadiness
  citizenship?: string
  work_permit?: string
  skills: Skill[]
  languages: Language[]
  experiences: Experience[]
  education: Education[]
  created_at: string
  updated_at: string
}

export interface ResumeCreate {
  title: string
  summary?: string
  desired_position?: string
  desired_salary_min?: number
  desired_salary_max?: number
  experience_years?: number
  employment_type?: EmploymentType
  schedule?: Schedule
  relocation?: RelocationReadiness
  business_trips?: BusinessTripReadiness
  citizenship?: string
  work_permit?: string
  skills?: Omit<Skill, 'id'>[]
  languages?: Omit<Language, 'id'>[]
  experiences?: Omit<Experience, 'id'>[]
  education?: Omit<Education, 'id'>[]
}

// Vacancy
export interface VacancyRequirementCreate {
  skill_name: string
  is_required: boolean
  min_level?: string
}

export interface VacancyRequirement {
  id: number
  skill_name: string
  is_required: boolean
  min_level?: string
}

export interface VacancyCreate {
  title: string
  description: string
  salary_min?: number
  salary_max?: number
  employment_type?: string
  experience_required?: number
  city?: string
  requirements?: VacancyRequirementCreate[]
}

export interface VacancyUpdate extends Partial<VacancyCreate> {
  is_active?: boolean
}

export interface Vacancy {
  id: number
  employer_id: number
  title: string
  description: string
  salary_min?: number
  salary_max?: number
  employment_type?: string
  experience_required: number
  city?: string
  is_active: boolean
  requirements: VacancyRequirement[]
  created_at: string
  updated_at: string
}

// Match
export interface Match {
  id: number
  sender_id: number
  receiver_id: number
  vacancy_id?: number
  resume_id?: number
  status: 'pending' | 'accepted' | 'rejected'
  sender_type: string
  compatibility_score?: number
  ai_analysis?: string
  created_at: string
  updated_at: string
}

// Messages
export interface Message {
  id: number
  conversation_id: number
  sender_id: number
  content: string
  is_read: boolean
  created_at: string
}

export interface Conversation {
  id: number
  match_id: number
  messages: Message[]
  created_at: string
  updated_at: string
}

// Расширенные типы для мессенджера
export interface ParticipantInfo {
  id: number
  first_name: string
  last_name: string
  avatar_url?: string
  company_name?: string
}

export interface ConversationListItem {
  id: number
  match_id: number
  participant: ParticipantInfo
  last_message?: Message
  unread_count: number
  updated_at: string
}

export interface ConversationDetail {
  id: number
  match_id: number
  participant: ParticipantInfo
  messages: Message[]
  created_at: string
  updated_at: string
}

// WebSocket сообщение
export interface WebSocketMessage {
  type: string
  message?: Message
  conversation_id?: number
  content?: string
}

// Swipe
export interface SwipeVacancyItem {
  id: number
  title: string
  description: string
  company_name?: string
  city?: string
  salary_min?: number
  salary_max?: number
  employment_type?: string
  experience_required: number
  requirements: string[]
  employer_id: number
  type: 'vacancy'
}

export interface SwipeResumeItem {
  id: number
  title: string
  summary?: string
  user_name: string
  city?: string
  desired_salary_min?: number
  desired_salary_max?: number
  experience_years: number
  employment_type?: string
  skills: string[]
  user_id: number
  type: 'resume'
}

export type SwipeFeedItem = SwipeVacancyItem | SwipeResumeItem

export interface SwipeLikeResponse {
  match: Match
  is_mutual: boolean
}

// Auth
export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

// API Error
export interface ApiError {
  detail: string
  status?: number
}
