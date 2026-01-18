export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  role: 'worker' | 'employer' | 'admin'
  avatar_url?: string
  phone?: string
  city?: string
  company_name?: string
  company_description?: string
  company_website?: string
  is_active: boolean
  is_verified: boolean
  created_at: string
}

export interface Skill {
  id: number
  name: string
  level?: string
}

export interface Experience {
  id: number
  company_name: string
  position: string
  description?: string
  start_date: string
  end_date?: string
  is_current: string
}

export interface Education {
  id: number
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
  employment_type?: string
  skills: Skill[]
  experiences: Experience[]
  education: Education[]
  created_at: string
  updated_at: string
}

export interface VacancyRequirement {
  id: number
  skill_name: string
  is_required: boolean
  min_level?: string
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

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}
