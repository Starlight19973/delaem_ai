import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Briefcase, GraduationCap, Plus, Edit2, Save, FileText, Upload, X, Send, MessageCircle } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'
import { resumesApi, usersApi } from '../services/api'

interface Skill {
  id?: number
  name: string
  level: string | null
}

interface Experience {
  id?: number
  company_name: string
  position: string
  description: string | null
  start_date: string
  end_date: string | null
  is_current: boolean
}

interface Education {
  id?: number
  institution: string
  degree: string | null
  field_of_study: string | null
  start_year: number | null
  end_year: number | null
}

interface Resume {
  id: number
  title: string
  summary: string | null
  desired_position: string | null
  desired_salary_min: number | null
  desired_salary_max: number | null
  experience_years: number
  employment_type: string | null
  skills: Skill[]
  experiences: Experience[]
  education: Education[]
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const [resume, setResume] = useState<Resume | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasResume, setHasResume] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    desired_position: '',
    desired_salary: '',
    experience_years: '0',
    employment_type: 'full_time',
    summary: '',
    city: '',
    phone: '',
    telegram: '',
    max_nickname: '',
  })

  const [skills, setSkills] = useState<Skill[]>([])
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    loadData()
  }, [isWorker])

  const loadData = async () => {
    setLoading(true)
    try {
      const userResponse = await usersApi.getMe()
      const userData = userResponse.data
      setUser(userData)

      setFormData(prev => ({
        ...prev,
        city: userData.city || '',
        phone: userData.phone || '',
        telegram: userData.telegram || '',
        max_nickname: userData.max_nickname || '',
      }))

      if (userData.role === 'worker') {
        try {
          const resumeResponse = await resumesApi.getMyResume()
          const resumeData = resumeResponse.data
          setResume(resumeData)
          setHasResume(true)
          setSkills(resumeData.skills || [])

          setFormData(prev => ({
            ...prev,
            title: resumeData.title || '',
            desired_position: resumeData.desired_position || '',
            desired_salary: resumeData.desired_salary_min?.toString() || '',
            experience_years: resumeData.experience_years?.toString() || '0',
            employment_type: resumeData.employment_type || 'full_time',
            summary: resumeData.summary || '',
          }))
        } catch {
          setHasResume(false)
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      setSkills([...skills, { name: newSkill.trim(), level: null }])
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await usersApi.updateMe({
        city: formData.city || undefined,
        phone: formData.phone || undefined,
        telegram: formData.telegram || undefined,
        max_nickname: formData.max_nickname || undefined,
      })

      const resumePayload = {
        title: formData.title || `Резюме ${user?.first_name}`,
        summary: formData.summary || null,
        desired_position: formData.desired_position || null,
        desired_salary_min: formData.desired_salary ? parseInt(formData.desired_salary) : null,
        desired_salary_max: null,
        experience_years: parseFloat(formData.experience_years) || 0,
        employment_type: formData.employment_type || null,
        skills: skills.map(s => ({ name: s.name, level: s.level })),
        experiences: [],
        education: [],
      }

      if (isCreating) {
        await resumesApi.createResume(resumePayload)
      } else {
        await resumesApi.updateResume(resumePayload)
      }

      await loadData()
      setIsCreating(false)
      setIsEditing(false)
    } catch (error) {
      console.error('Error saving:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-500"></div>
        </div>
      </div>
    )
  }

  // Worker без резюме
  if (isWorker && !hasResume && !isCreating) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-surface-900">Мое резюме</h1>
          <p className="text-surface-600 mt-2">Создайте резюме, чтобы работодатели могли вас найти</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="gradient" className="text-center py-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-24 h-24 bg-accent-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-accent-200"
            >
              <FileText className="text-accent-600" size={48} />
            </motion.div>

            <h2 className="text-2xl font-bold text-surface-900 mb-3">
              У вас ещё нет резюме
            </h2>
            <p className="text-surface-600 mb-8 max-w-md mx-auto">
              Создайте резюме, чтобы работодатели могли найти вас
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => setIsCreating(true)}>
                <Plus size={20} className="mr-2" />
                Создать резюме
              </Button>
              <Button variant="secondary" size="lg" disabled>
                <Upload size={20} className="mr-2" />
                Загрузить PDF
                <span className="ml-2 text-xs bg-surface-200 px-2 py-0.5 rounded-full">скоро</span>
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

  // Форма создания/редактирования
  if (isCreating || isEditing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-surface-900">
                {isCreating ? 'Создание резюме' : 'Редактирование резюме'}
              </h1>
              <p className="text-surface-600 mt-2">Заполните информацию о себе</p>
            </div>
            <Button variant="ghost" onClick={() => {
              setIsCreating(false)
              setIsEditing(false)
              if (resume) {
                setSkills(resume.skills || [])
              }
            }}>
              <X size={20} className="mr-2" />
              Отмена
            </Button>
          </div>
        </motion.div>

        <div className="space-y-6">
          {/* Основная информация */}
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-6">Основная информация</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Название резюме"
                name="title"
                placeholder="Например: Frontend Developer"
                value={formData.title}
                onChange={handleChange}
              />
              <Input
                label="Желаемая должность"
                name="desired_position"
                placeholder="Например: Senior React Developer"
                value={formData.desired_position}
                onChange={handleChange}
              />
              <Input
                label="Желаемый уровень З/П (₽)"
                name="desired_salary"
                type="number"
                placeholder="150000 (необязательно)"
                value={formData.desired_salary}
                onChange={handleChange}
              />
              <Input
                label="Опыт работы (лет)"
                name="experience_years"
                type="number"
                placeholder="3"
                value={formData.experience_years}
                onChange={handleChange}
              />
              <Input
                label="Город"
                name="city"
                placeholder="Москва"
                value={formData.city}
                onChange={handleChange}
              />
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">
                  Тип занятости
                </label>
                <select
                  name="employment_type"
                  value={formData.employment_type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30"
                >
                  <option value="full_time">Полная занятость</option>
                  <option value="part_time">Частичная занятость</option>
                  <option value="remote">Удалённая работа</option>
                  <option value="contract">Проектная работа</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-surface-700 mb-2">
                О себе
              </label>
              <textarea
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                placeholder="Расскажите о себе, своих целях и достижениях..."
                rows={4}
                className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 resize-none"
              />
            </div>
          </Card>

          {/* Контакты */}
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-2">Контакты</h3>
            <p className="text-surface-500 text-sm mb-6">Эти данные помогут работодателям связаться с вами</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Телефон"
                name="phone"
                placeholder="+7 (999) 123-45-67"
                value={formData.phone}
                onChange={handleChange}
              />
              <Input
                label="Telegram"
                name="telegram"
                placeholder="@username"
                value={formData.telegram}
                onChange={handleChange}
              />
              <Input
                label="Max (Claude)"
                name="max_nickname"
                placeholder="nickname"
                value={formData.max_nickname}
                onChange={handleChange}
              />
            </div>
          </Card>

          {/* Навыки */}
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-6">Навыки</h3>

            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Введите навык и нажмите Enter..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                className="flex-1"
              />
              <Button onClick={handleAddSkill}>
                <Plus size={20} />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <Badge key={index} variant="primary" className="pr-2">
                  {skill.name}
                  <button
                    onClick={() => handleRemoveSkill(index)}
                    className="ml-2 text-accent-500 hover:text-accent-700"
                  >
                    <X size={14} />
                  </button>
                </Badge>
              ))}
              {skills.length === 0 && (
                <p className="text-surface-500 text-sm">Добавьте свои навыки (например: Python, React, Docker)</p>
              )}
            </div>
          </Card>

          {/* Кнопки */}
          <div className="flex justify-end gap-4">
            <Button variant="secondary" onClick={() => {
              setIsCreating(false)
              setIsEditing(false)
            }}>
              Отмена
            </Button>
            <Button onClick={handleSave} isLoading={saving}>
              <Save size={20} className="mr-2" />
              {isCreating ? 'Создать резюме' : 'Сохранить'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Просмотр резюме
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-surface-900">Мое резюме</h1>
            <p className="text-surface-600 mt-2">Управляйте своим профилем</p>
          </div>
          <Button onClick={() => setIsEditing(true)}>
            <Edit2 size={18} className="mr-2" />
            Редактировать
          </Button>
        </div>
      </motion.div>

      <div className="space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card hover={false}>
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-28 h-28 bg-accent-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-button">
                  {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                </div>
              </div>

              {/* Main Info */}
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-surface-900 mb-1">
                  {user?.first_name} {user?.last_name}
                </h2>
                <p className="text-lg text-accent-600 mb-4">
                  {resume?.desired_position || resume?.title || 'Должность не указана'}
                </p>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-sm">
                  {resume?.desired_salary_min && (
                    <span className="text-surface-600">
                      З/П: <span className="text-surface-900 font-medium">{resume.desired_salary_min.toLocaleString()} ₽</span>
                    </span>
                  )}
                  {resume && resume.experience_years > 0 && (
                    <span className="text-surface-600">
                      Опыт: <span className="text-surface-900 font-medium">{resume.experience_years} лет</span>
                    </span>
                  )}
                  {resume?.employment_type && (
                    <span className="text-surface-600">
                      <span className="text-surface-900 font-medium">
                        {resume.employment_type === 'full_time' && 'Полная занятость'}
                        {resume.employment_type === 'part_time' && 'Частичная занятость'}
                        {resume.employment_type === 'remote' && 'Удалённая работа'}
                        {resume.employment_type === 'contract' && 'Проектная работа'}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Contacts Grid */}
            <div className="mt-6 pt-6 border-t border-surface-200">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                  <Mail size={18} className="text-accent-500 flex-shrink-0" />
                  <span className="text-surface-700 text-sm truncate">{user?.email}</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                  <Phone size={18} className="text-accent-500 flex-shrink-0" />
                  <span className="text-surface-700 text-sm">{(user as any)?.phone || 'Не указан'}</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                  <Send size={18} className="text-accent-500 flex-shrink-0" />
                  <span className="text-surface-700 text-sm">{(user as any)?.telegram || 'Не указан'}</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                  <MessageCircle size={18} className="text-accent-500 flex-shrink-0" />
                  <span className="text-surface-700 text-sm">{(user as any)?.max_nickname || 'Не указан'}</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                  <MapPin size={18} className="text-accent-500 flex-shrink-0" />
                  <span className="text-surface-700 text-sm">{(user as any)?.city || 'Не указан'}</span>
                </div>
              </div>
            </div>

            {/* Summary */}
            {resume?.summary && (
              <div className="mt-6 pt-6 border-t border-surface-200">
                <h4 className="text-sm font-semibold text-surface-500 mb-2 uppercase tracking-wider">О себе</h4>
                <p className="text-surface-700">{resume.summary}</p>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-4">Навыки</h3>
            <div className="flex flex-wrap gap-2">
              {resume?.skills && resume.skills.length > 0 ? (
                resume.skills.map((skill, index) => (
                  <Badge key={skill.id || index} variant="primary">
                    {skill.name}
                  </Badge>
                ))
              ) : (
                <p className="text-surface-500">Навыки не указаны</p>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Experience */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Briefcase size={20} className="text-accent-500" />
              Опыт работы
            </h3>
            {resume?.experiences && resume.experiences.length > 0 ? (
              <div className="space-y-4">
                {resume.experiences.map((exp, index) => (
                  <div key={exp.id || index} className="relative pl-6 border-l-2 border-accent-200">
                    <div className="absolute -left-2 top-0 w-4 h-4 bg-accent-500 rounded-full" />
                    <h4 className="font-semibold text-surface-900">{exp.position}</h4>
                    <p className="text-accent-600">{exp.company_name}</p>
                    {exp.description && <p className="text-surface-600 mt-1">{exp.description}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-surface-500">Опыт работы не указан</p>
            )}
          </Card>
        </motion.div>

        {/* Education */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card hover={false}>
            <h3 className="text-xl font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <GraduationCap size={20} className="text-amber-500" />
              Образование
            </h3>
            {resume?.education && resume.education.length > 0 ? (
              <div className="space-y-4">
                {resume.education.map((edu, index) => (
                  <div key={edu.id || index} className="relative pl-6 border-l-2 border-amber-200">
                    <div className="absolute -left-2 top-0 w-4 h-4 bg-amber-500 rounded-full" />
                    <h4 className="font-semibold text-surface-900">{edu.degree || 'Образование'}</h4>
                    <p className="text-amber-600">{edu.institution}</p>
                    {edu.field_of_study && <p className="text-surface-500 text-sm">{edu.field_of_study}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-surface-500">Образование не указано</p>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
