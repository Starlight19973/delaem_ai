import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Mail, Phone, MapPin, Briefcase, GraduationCap, Plus, Edit2, Save,
  FileText, Upload, X, Send, MessageCircle, Globe, User, Calendar,
  Car, Plane, Clock, AlertCircle, Trash2, FileStack, CheckCircle
} from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'
import { resumesApi, usersApi, SCHEDULE_LABELS, RELOCATION_LABELS, BUSINESS_TRIP_LABELS, EMPLOYMENT_TYPE_LABELS, LANGUAGE_LEVEL_LABELS, GENDER_LABELS } from '../services/api'
import type { Resume, Skill, Language, Experience, Education, Schedule, RelocationReadiness, BusinessTripReadiness, LanguageLevel, Gender } from '../types'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const [resume, setResume] = useState<Resume | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [hasResume, setHasResume] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Form data - личные данные из User
  const [userForm, setUserForm] = useState({
    first_name: '',
    last_name: '',
    middle_name: '',
    phone: '',
    telegram: '',
    max_nickname: '',
    city: '',
    birth_date: '',
    gender: '' as Gender | '',
  })

  // Form data - резюме
  const [resumeForm, setResumeForm] = useState({
    title: '',
    desired_position: '',
    desired_salary_min: '',
    desired_salary_max: '',
    experience_years: '0',
    employment_type: 'full_time',
    schedule: '' as Schedule | '',
    relocation: 'not_ready' as RelocationReadiness,
    business_trips: 'never' as BusinessTripReadiness,
    citizenship: 'Россия',
    summary: '',
  })

  const [skills, setSkills] = useState<Skill[]>([])
  const [newSkill, setNewSkill] = useState('')
  const [languages, setLanguages] = useState<Language[]>([])
  const [newLanguage, setNewLanguage] = useState({ name: '', level: 'b1' as LanguageLevel })

  // Загрузка данных
  useEffect(() => {
    loadData()
  }, [isWorker])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      // Загружаем данные пользователя
      const userResponse = await usersApi.getMe()
      const userData = userResponse.data
      setUser(userData)

      // Заполняем форму пользователя
      setUserForm({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        middle_name: userData.middle_name || '',
        phone: userData.phone || '',
        telegram: userData.telegram || '',
        max_nickname: userData.max_nickname || '',
        city: userData.city || '',
        birth_date: userData.birth_date ? userData.birth_date.split('T')[0] : '',
        gender: userData.gender || '',
      })

      // Загружаем резюме для worker
      if (userData.role === 'worker') {
        try {
          const resumeResponse = await resumesApi.getMyResume()
          const resumeData = resumeResponse.data
          setResume(resumeData)
          setHasResume(true)
          setSkills(resumeData.skills || [])
          setLanguages(resumeData.languages || [])

          // Заполняем форму резюме
          setResumeForm({
            title: resumeData.title || '',
            desired_position: resumeData.desired_position || '',
            desired_salary_min: resumeData.desired_salary_min?.toString() || '',
            desired_salary_max: resumeData.desired_salary_max?.toString() || '',
            experience_years: resumeData.experience_years?.toString() || '0',
            employment_type: resumeData.employment_type || 'full_time',
            schedule: resumeData.schedule || '',
            relocation: resumeData.relocation || 'not_ready',
            business_trips: resumeData.business_trips || 'never',
            citizenship: resumeData.citizenship || 'Россия',
            summary: resumeData.summary || '',
          })
        } catch {
          setHasResume(false)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки данных')
    } finally {
      setLoading(false)
    }
  }

  const handleUserChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setUserForm({ ...userForm, [e.target.name]: e.target.value })
  }

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setResumeForm({ ...resumeForm, [e.target.name]: e.target.value })
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.find(s => s.name.toLowerCase() === newSkill.trim().toLowerCase())) {
      setSkills([...skills, { name: newSkill.trim(), level: null }])
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index))
  }

  const handleAddLanguage = () => {
    if (newLanguage.name.trim() && !languages.find(l => l.name.toLowerCase() === newLanguage.name.trim().toLowerCase())) {
      setLanguages([...languages, { name: newLanguage.name.trim(), level: newLanguage.level }])
      setNewLanguage({ name: '', level: 'b1' })
    }
  }

  const handleRemoveLanguage = (index: number) => {
    setLanguages(languages.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      // Обновляем данные пользователя
      await usersApi.updateMe({
        first_name: userForm.first_name || undefined,
        last_name: userForm.last_name || undefined,
        middle_name: userForm.middle_name || undefined,
        phone: userForm.phone || undefined,
        telegram: userForm.telegram || undefined,
        max_nickname: userForm.max_nickname || undefined,
        city: userForm.city || undefined,
        birth_date: userForm.birth_date || undefined,
        gender: userForm.gender || undefined,
      })

      // Формируем payload для резюме
      const resumePayload = {
        title: resumeForm.title || `Резюме ${userForm.first_name}`,
        summary: resumeForm.summary || undefined,
        desired_position: resumeForm.desired_position || undefined,
        desired_salary_min: resumeForm.desired_salary_min ? parseInt(resumeForm.desired_salary_min) : undefined,
        desired_salary_max: resumeForm.desired_salary_max ? parseInt(resumeForm.desired_salary_max) : undefined,
        experience_years: parseFloat(resumeForm.experience_years) || 0,
        employment_type: resumeForm.employment_type || undefined,
        schedule: resumeForm.schedule || undefined,
        relocation: resumeForm.relocation,
        business_trips: resumeForm.business_trips,
        citizenship: resumeForm.citizenship || undefined,
        skills: skills.map(s => ({ name: s.name, level: s.level })),
        languages: languages.map(l => ({ name: l.name, level: l.level })),
        experiences: [],
        education: [],
      }

      if (isCreating) {
        await resumesApi.createResume(resumePayload)
        setSuccess('Резюме успешно создано!')
      } else {
        await resumesApi.updateResume(resumePayload)
        setSuccess('Изменения сохранены!')
      }

      await loadData()
      setIsCreating(false)
      setIsEditing(false)
    } catch (err: any) {
      setError(err.message || 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteResume = async () => {
    setDeleting(true)
    setError(null)
    try {
      await resumesApi.deleteResume()
      setSuccess('Резюме удалено')
      setResume(null)
      setHasResume(false)
      setShowDeleteConfirm(false)
      // Сбрасываем форму резюме
      setResumeForm({
        title: '',
        desired_position: '',
        desired_salary_min: '',
        desired_salary_max: '',
        experience_years: '0',
        employment_type: 'full_time',
        schedule: '' as Schedule | '',
        relocation: 'not_ready' as RelocationReadiness,
        business_trips: 'never' as BusinessTripReadiness,
        citizenship: 'Россия',
        summary: '',
      })
      setSkills([])
      setLanguages([])
    } catch (err: any) {
      setError(err.message || 'Ошибка удаления резюме')
    } finally {
      setDeleting(false)
    }
  }

  // Уведомление (позиция ниже шапки - top-20 = 80px)
  const Notification = () => {
    if (!error && !success) return null
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`fixed top-20 right-4 z-50 p-4 rounded-xl flex items-center gap-3 shadow-lg ${
          error ? 'bg-danger-500 text-white' : 'bg-success-500 text-white'
        }`}
      >
        {error ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
        <span>{error || success}</span>
        <button onClick={() => { setError(null); setSuccess(null) }} className="ml-2 hover:opacity-70">
          <X size={18} />
        </button>
      </motion.div>
    )
  }

  // Модальное окно подтверждения удаления
  const DeleteConfirmModal = () => {
    if (!showDeleteConfirm) return null
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={() => setShowDeleteConfirm(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white border border-surface-300 rounded-2xl p-6 max-w-md mx-4 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-danger-50 rounded-xl flex items-center justify-center">
              <Trash2 className="text-danger-500" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-surface-900">Удалить резюме?</h3>
              <p className="text-surface-600 text-sm">Это действие нельзя отменить</p>
            </div>
          </div>
          <p className="text-surface-700 mb-6">
            Вы уверены, что хотите удалить своё резюме? Все данные будут потеряны.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteResume}
              isLoading={deleting}
            >
              <Trash2 size={18} className="mr-2" />
              Удалить
            </Button>
          </div>
        </motion.div>
      </motion.div>
    )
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

  // Worker без резюме - CTA создать
  if (isWorker && !hasResume && !isCreating) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Notification />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-surface-900">Мое резюме</h1>
          <p className="text-surface-600 mt-2">Создайте резюме, чтобы работодатели могли вас найти</p>
        </motion.div>

        <Card variant="gradient" className="text-center py-12">
          <div className="w-24 h-24 bg-accent-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-button">
            <FileText className="text-accent-500" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-3">У вас ещё нет резюме</h2>
          <p className="text-surface-700 mb-8 max-w-md mx-auto">
            Создайте резюме за пару минут — укажите основную информацию, навыки и желаемые условия работы
          </p>
          <Button size="lg" glow onClick={() => setIsCreating(true)}>
            <Plus size={20} className="mr-2" />
            Создать резюме
          </Button>
        </Card>
      </div>
    )
  }

  // Форма создания/редактирования
  if (isCreating || isEditing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Notification />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-surface-900">
                {isCreating ? 'Создание резюме' : 'Редактирование резюме'}
              </h1>
              <p className="text-surface-600 mt-2">Заполните информацию о себе</p>
            </div>
            <Button variant="ghost" onClick={() => { setIsCreating(false); setIsEditing(false); loadData() }}>
              <X size={20} className="mr-2" />
              Отмена
            </Button>
          </div>
        </motion.div>

        <div className="space-y-6">
          {/* Личные данные */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-6 flex items-center gap-2">
              <User size={20} className="text-accent-500" />
              Личные данные
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Фамилия *" name="last_name" placeholder="Иванов" value={userForm.last_name} onChange={handleUserChange} required />
              <Input label="Имя *" name="first_name" placeholder="Иван" value={userForm.first_name} onChange={handleUserChange} required />
              <Input label="Отчество" name="middle_name" placeholder="Иванович" value={userForm.middle_name} onChange={handleUserChange} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <Input label="Дата рождения" name="birth_date" type="date" value={userForm.birth_date} onChange={handleUserChange} />
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">Пол</label>
                <select name="gender" value={userForm.gender} onChange={handleUserChange} className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none">
                  <option value="">Не указан</option>
                  <option value="male">Мужской</option>
                  <option value="female">Женский</option>
                </select>
              </div>
              <Input label="Город" name="city" placeholder="Москва" value={userForm.city} onChange={handleUserChange} />
            </div>
          </Card>

          {/* Контакты */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-2 flex items-center gap-2">
              <Phone size={20} className="text-accent-500" />
              Контакты
            </h3>
            <p className="text-surface-500 text-sm mb-6">Эти данные будут видны работодателям после взаимного интереса</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Телефон" name="phone" placeholder="+7 (999) 123-45-67" value={userForm.phone} onChange={handleUserChange} />
              <Input label="Telegram" name="telegram" placeholder="@username" value={userForm.telegram} onChange={handleUserChange} />
              <Input label="Max" name="max_nickname" placeholder="@nickname" value={userForm.max_nickname} onChange={handleUserChange} />
            </div>
          </Card>

          {/* Желаемая должность и условия */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-6 flex items-center gap-2">
              <Briefcase size={20} className="text-accent-500" />
              Желаемая должность и условия
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Название резюме *" name="title" placeholder="Frontend Developer" value={resumeForm.title} onChange={handleResumeChange} required />
              <Input label="Желаемая должность" name="desired_position" placeholder="Senior React Developer" value={resumeForm.desired_position} onChange={handleResumeChange} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <Input label="Зарплата от (₽)" name="desired_salary_min" type="number" placeholder="150000" value={resumeForm.desired_salary_min} onChange={handleResumeChange} />
              <Input label="Зарплата до (₽)" name="desired_salary_max" type="number" placeholder="250000" value={resumeForm.desired_salary_max} onChange={handleResumeChange} />
              <Input label="Опыт работы (лет)" name="experience_years" type="number" step="0.5" placeholder="3" value={resumeForm.experience_years} onChange={handleResumeChange} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">Тип занятости</label>
                <select name="employment_type" value={resumeForm.employment_type} onChange={handleResumeChange} className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none">
                  {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">График работы</label>
                <select name="schedule" value={resumeForm.schedule} onChange={handleResumeChange} className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none">
                  <option value="">Не важно</option>
                  {Object.entries(SCHEDULE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">Готовность к переезду</label>
                <select name="relocation" value={resumeForm.relocation} onChange={handleResumeChange} className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none">
                  {Object.entries(RELOCATION_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">Командировки</label>
                <select name="business_trips" value={resumeForm.business_trips} onChange={handleResumeChange} className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none">
                  {Object.entries(BUSINESS_TRIP_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <Input label="Гражданство" name="citizenship" placeholder="Россия" value={resumeForm.citizenship} onChange={handleResumeChange} />
            </div>
          </Card>

          {/* О себе */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-4">О себе</h3>
            <textarea
              name="summary"
              value={resumeForm.summary}
              onChange={handleResumeChange}
              placeholder="Расскажите о себе, своём опыте, достижениях и целях..."
              rows={4}
              className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none resize-none"
            />
          </Card>

          {/* Навыки */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-6">Ключевые навыки</h3>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Введите навык и нажмите Enter..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                className="flex-1"
              />
              <Button onClick={handleAddSkill}><Plus size={20} /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <Badge key={index} variant="primary" className="pr-2">
                  {skill.name}
                  <button onClick={() => handleRemoveSkill(index)} className="ml-2 text-accent-500 hover:text-accent-700">
                    <X size={14} />
                  </button>
                </Badge>
              ))}
              {skills.length === 0 && <p className="text-surface-500 text-sm">Добавьте свои навыки (например: Python, React, Docker)</p>}
            </div>
          </Card>

          {/* Языки */}
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-6 flex items-center gap-2">
              <Globe size={20} className="text-accent-500" />
              Знание языков
            </h3>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Язык (напр. Английский)"
                value={newLanguage.name}
                onChange={(e) => setNewLanguage({ ...newLanguage, name: e.target.value })}
                className="flex-1"
              />
              <select
                value={newLanguage.level}
                onChange={(e) => setNewLanguage({ ...newLanguage, level: e.target.value as LanguageLevel })}
                className="px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none"
              >
                {Object.entries(LANGUAGE_LEVEL_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <Button onClick={handleAddLanguage}><Plus size={20} /></Button>
            </div>
            <div className="space-y-2">
              {languages.map((lang, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-surface-50 rounded-xl">
                  <div>
                    <span className="text-surface-900 font-medium">{lang.name}</span>
                    <span className="text-surface-500 text-sm ml-3">{LANGUAGE_LEVEL_LABELS[lang.level]}</span>
                  </div>
                  <button onClick={() => handleRemoveLanguage(index)} className="text-surface-500 hover:text-danger-500">
                    <X size={18} />
                  </button>
                </div>
              ))}
              {languages.length === 0 && <p className="text-surface-500 text-sm">Добавьте языки, которыми владеете</p>}
            </div>
          </Card>

          {/* Кнопки */}
          <div className="flex justify-end gap-4">
            <Button variant="secondary" onClick={() => { setIsCreating(false); setIsEditing(false); loadData() }}>
              Отмена
            </Button>
            <Button onClick={handleSave} isLoading={saving} glow>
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
      <Notification />
      <DeleteConfirmModal />

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-surface-900">Мой профиль</h1>
            <p className="text-surface-600 mt-2">Управляйте своим резюме и профилем</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => {}}>
              <FileStack size={18} className="mr-2" />
              Мои резюме
            </Button>
            <Button onClick={() => setIsEditing(true)}>
              <Edit2 size={18} className="mr-2" />
              Редактировать
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="space-y-6">
        {/* Profile Card */}
        <Card hover={false} variant="glass">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              <div className="w-28 h-28 bg-accent-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-button">
                {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-surface-900 mb-1">
                {user?.last_name} {user?.first_name} {user?.middle_name}
              </h2>
              <p className="text-lg text-accent-500 mb-4">
                {resume?.desired_position || resume?.title || 'Должность не указана'}
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                {resume?.desired_salary_min && (
                  <span className="text-surface-700">
                    З/П: <span className="text-surface-900 font-medium">
                      {resume.desired_salary_min.toLocaleString()}
                      {resume.desired_salary_max && ` — ${resume.desired_salary_max.toLocaleString()}`} ₽
                    </span>
                  </span>
                )}
                {resume && resume.experience_years > 0 && (
                  <span className="text-surface-700">
                    Опыт: <span className="text-surface-900 font-medium">{resume.experience_years} лет</span>
                  </span>
                )}
                {resume?.employment_type && (
                  <span className="text-surface-900 font-medium">{EMPLOYMENT_TYPE_LABELS[resume.employment_type]}</span>
                )}
              </div>
            </div>
          </div>

          {/* Контакты */}
          <div className="mt-6 pt-6 border-t border-surface-300">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                <Mail size={18} className="text-accent-500 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-surface-500 text-xs">Email</p>
                  <p className="text-surface-800 text-sm truncate">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                <Phone size={18} className="text-accent-500 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-surface-500 text-xs">Телефон</p>
                  <p className="text-surface-800 text-sm">{user?.phone || 'Не указан'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl">
                <MapPin size={18} className="text-accent-500 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-surface-500 text-xs">Город</p>
                  <p className="text-surface-800 text-sm">{user?.city || 'Не указан'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Условия работы */}
          {resume && (
            <div className="mt-4 flex flex-wrap gap-2">
              {resume.schedule && (
                <Badge variant="secondary">
                  <Clock size={14} className="mr-1" />
                  {SCHEDULE_LABELS[resume.schedule]}
                </Badge>
              )}
              {resume.relocation && resume.relocation !== 'not_ready' && (
                <Badge variant="secondary">
                  <Car size={14} className="mr-1" />
                  {RELOCATION_LABELS[resume.relocation]}
                </Badge>
              )}
              {resume.business_trips && resume.business_trips !== 'never' && (
                <Badge variant="secondary">
                  <Plane size={14} className="mr-1" />
                  {BUSINESS_TRIP_LABELS[resume.business_trips]}
                </Badge>
              )}
            </div>
          )}

          {/* О себе */}
          {resume?.summary && (
            <div className="mt-6 pt-6 border-t border-surface-300">
              <h4 className="text-sm font-medium text-surface-600 mb-2">О себе</h4>
              <p className="text-surface-800 whitespace-pre-line">{resume.summary}</p>
            </div>
          )}
        </Card>

        {/* Skills */}
        <Card hover={false} variant="glass">
          <h3 className="text-xl font-semibold text-surface-900 mb-4">Ключевые навыки</h3>
          <div className="flex flex-wrap gap-2">
            {resume?.skills && resume.skills.length > 0 ? (
              resume.skills.map((skill, index) => (
                <Badge key={skill.id || index} variant="primary">{skill.name}</Badge>
              ))
            ) : (
              <p className="text-surface-500">Навыки не указаны</p>
            )}
          </div>
        </Card>

        {/* Languages */}
        {resume?.languages && resume.languages.length > 0 && (
          <Card hover={false} variant="glass">
            <h3 className="text-xl font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Globe size={20} className="text-accent-500" />
              Знание языков
            </h3>
            <div className="space-y-2">
              {resume.languages.map((lang, index) => (
                <div key={lang.id || index} className="flex items-center justify-between p-3 bg-surface-50 rounded-xl">
                  <span className="text-surface-900 font-medium">{lang.name}</span>
                  <span className="text-surface-600 text-sm">{LANGUAGE_LEVEL_LABELS[lang.level]}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Действия с резюме */}
        <Card hover={false} variant="glass">
          <h3 className="text-xl font-semibold text-surface-900 mb-4">Управление резюме</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => { setHasResume(false); setIsCreating(true) }}>
              <Plus size={18} className="mr-2" />
              Создать новое резюме
            </Button>
            <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 size={18} className="mr-2" />
              Удалить резюме
            </Button>
          </div>
          <p className="text-surface-500 text-sm mt-4">
            При создании нового резюме текущее будет заменено. Удаление резюме необратимо.
          </p>
        </Card>
      </div>
    </div>
  )
}
