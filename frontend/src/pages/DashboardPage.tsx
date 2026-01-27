import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, Navigate } from 'react-router-dom'
import { Search, MessageCircle, User, Users, Briefcase, Plus, Zap, ChevronRight, FileText, Upload, Sparkles } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useAuthStore } from '../store/authStore'
import { resumesApi } from '../services/api'

interface Resume {
  id: number
  title: string
  desired_position?: string
  skills: Array<{ id?: number; name: string; level?: string }>
  experiences: Array<{ id?: number; company_name: string; position: string }>
  education: Array<{ id?: number; institution: string; degree?: string }>
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  if (user?.role === 'employer') {
    return <Navigate to="/employer" replace />
  }

  const isWorker = user?.role === 'worker'

  const [resume, setResume] = useState<Resume | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasResume, setHasResume] = useState(false)

  useEffect(() => {
    if (isWorker) {
      loadResume()
    } else {
      setLoading(false)
    }
  }, [isWorker])

  const loadResume = async () => {
    try {
      const response = await resumesApi.getMyResume()
      setResume(response.data)
      setHasResume(true)
    } catch {
      setHasResume(false)
    } finally {
      setLoading(false)
    }
  }

  const calculateProfileCompletion = () => {
    if (!resume) return 0

    let completion = 0
    if (user?.first_name && user?.last_name) completion += 10
    if (resume.title) completion += 15
    if (resume.desired_position) completion += 15
    if (resume.skills && resume.skills.length >= 3) completion += 20
    if (resume.experiences && resume.experiences.length > 0) completion += 25
    if (resume.education && resume.education.length > 0) completion += 15

    return Math.min(completion, 100)
  }

  const profileCompletion = calculateProfileCompletion()

  const quickActions = isWorker
    ? [
        { to: '/swipe', label: 'Найти вакансию', icon: Search, color: 'bg-accent-500' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, color: 'bg-amber-500' },
        { to: '/profile', label: 'Мое резюме', icon: User, color: 'bg-emerald-500' },
      ]
    : [
        { to: '/swipe', label: 'Найти кандидата', icon: Users, color: 'bg-accent-500' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, color: 'bg-amber-500' },
        { to: '/profile', label: 'Мои вакансии', icon: Briefcase, color: 'bg-emerald-500' },
      ]

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-500"></div>
        </div>
      </div>
    )
  }

  // Worker без резюме
  if (isWorker && !hasResume) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl font-bold text-surface-900">
            Привет, <span className="gradient-text">{user?.first_name}</span>!
          </h1>
          <p className="text-surface-600 mt-2">
            Давайте создадим ваше резюме и начнём поиск работы
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="gradient">
            <div className="text-center py-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-24 h-24 bg-accent-50 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-accent-200"
              >
                <FileText className="text-accent-600" size={48} />
              </motion.div>

              <h2 className="text-3xl font-bold text-surface-900 mb-4">
                Создайте своё резюме
              </h2>
              <p className="text-surface-600 mb-8 max-w-lg mx-auto text-lg">
                Заполните профиль, чтобы работодатели могли найти вас и начните свайпать вакансии мечты
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/profile">
                  <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-4">
                    <Plus size={24} className="mr-2" />
                    Создать резюме
                  </Button>
                </Link>
                <Button variant="secondary" size="lg" className="w-full sm:w-auto text-lg px-8 py-4" disabled>
                  <Upload size={24} className="mr-2" />
                  Загрузить PDF
                  <span className="ml-2 text-xs bg-surface-200 px-2 py-0.5 rounded-full">скоро</span>
                </Button>
              </div>

              {/* Tips */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left"
              >
                {[
                  {
                    icon: FileText,
                    title: 'Заполните профиль',
                    description: 'Укажите навыки, опыт и желаемую должность',
                    color: 'bg-accent-50 text-accent-600',
                  },
                  {
                    icon: Zap,
                    title: 'AI подберёт вакансии',
                    description: 'Умный алгоритм найдёт подходящие предложения',
                    color: 'bg-amber-50 text-amber-600',
                  },
                  {
                    icon: Search,
                    title: 'Свайпайте и находите',
                    description: 'Лайкните вакансию — и ждите мэтч от работодателя',
                    color: 'bg-success-50 text-success-600',
                  },
                ].map((tip, index) => {
                  const Icon = tip.icon
                  return (
                    <motion.div
                      key={tip.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="p-6 bg-white rounded-2xl border border-surface-200 shadow-soft"
                    >
                      <div className={`w-12 h-12 ${tip.color} rounded-xl flex items-center justify-center mb-4`}>
                        <Icon size={24} />
                      </div>
                      <h3 className="font-semibold text-surface-900 mb-2">{tip.title}</h3>
                      <p className="text-surface-600 text-sm">{tip.description}</p>
                    </motion.div>
                  )
                })}
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-surface-900">
          Привет, <span className="gradient-text">{user?.first_name}</span>!
        </h1>
        <p className="text-surface-600 mt-1">
          {isWorker ? 'Найдите работу мечты сегодня' : 'Найдите идеального кандидата'}
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        {quickActions.map((action, index) => {
          const Icon = action.icon
          return (
            <Link key={action.to} to={action.to}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden rounded-2xl ${action.color} p-6 cursor-pointer shadow-card hover:shadow-card-hover transition-all duration-200`}
              >
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    {action.label}
                    <ChevronRight size={20} className="opacity-70" />
                  </h3>
                </div>

                <div className="absolute -right-4 -bottom-4 opacity-10">
                  <Icon size={100} />
                </div>
              </motion.div>
            </Link>
          )
        })}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          {isWorker && hasResume && resume ? (
            <Card hover={false}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-surface-900 flex items-center gap-2">
                  <FileText size={20} className="text-accent-600" />
                  Ваше резюме
                </h2>
                <Link to="/profile">
                  <Button variant="ghost" size="sm">
                    Редактировать
                  </Button>
                </Link>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
                  <h3 className="font-semibold text-surface-900 mb-1">{resume.title || 'Без названия'}</h3>
                  {resume.desired_position && (
                    <p className="text-surface-600">{resume.desired_position}</p>
                  )}
                </div>

                {resume.skills && resume.skills.length > 0 && (
                  <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
                    <h4 className="text-sm font-medium text-surface-600 mb-2">Навыки</h4>
                    <div className="flex flex-wrap gap-2">
                      {resume.skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill.id}
                          className="px-3 py-1 bg-accent-50 text-accent-700 rounded-full text-sm border border-accent-200"
                        >
                          {skill.name}
                        </span>
                      ))}
                      {resume.skills.length > 5 && (
                        <span className="px-3 py-1 bg-surface-100 text-surface-600 rounded-full text-sm font-medium">
                          +{resume.skills.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {resume.experiences && resume.experiences.length > 0 && (
                  <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
                    <h4 className="text-sm font-medium text-surface-600 mb-2">Последний опыт</h4>
                    <p className="font-medium text-surface-900">{resume.experiences[0].position}</p>
                    <p className="text-surface-600">{resume.experiences[0].company_name}</p>
                  </div>
                )}
              </div>
            </Card>
          ) : (
            <Card hover={false}>
              <div className="flex items-center gap-2 mb-6">
                <Sparkles size={20} className="text-amber-500" />
                <h2 className="text-xl font-semibold text-surface-900">
                  Как найти работу быстрее
                </h2>
              </div>

              <div className="space-y-4">
                {[
                  {
                    title: 'Создайте полное резюме',
                    description: 'Профили с фото получают на 40% больше откликов',
                    icon: FileText,
                  },
                  {
                    title: 'Укажите ключевые навыки',
                    description: 'AI подберёт вакансии, соответствующие вашему опыту',
                    icon: Zap,
                  },
                  {
                    title: 'Свайпайте регулярно',
                    description: 'Новые вакансии появляются каждый день',
                    icon: Search,
                  },
                ].map((tip, index) => {
                  const Icon = tip.icon
                  return (
                    <motion.div
                      key={tip.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-start gap-4 p-4 bg-surface-50 rounded-xl border border-surface-200"
                    >
                      <div className="w-10 h-10 bg-accent-50 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon size={20} className="text-accent-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-surface-900 mb-1">{tip.title}</h3>
                        <p className="text-sm text-surface-500">{tip.description}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </Card>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-6"
        >
          {/* Profile Completion */}
          {isWorker && (
            <Card hover={false}>
              <h3 className="font-semibold text-surface-900 mb-4">Заполненность профиля</h3>
              <div className="relative pt-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-accent-600">{profileCompletion}%</span>
                </div>
                <div className="overflow-hidden h-2 rounded-full bg-surface-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${profileCompletion}%` }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="h-full bg-accent-500 rounded-full"
                  />
                </div>
              </div>

              {profileCompletion < 100 && (
                <div className="mt-4 space-y-2">
                  {!hasResume && (
                    <p className="text-sm text-surface-600 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Создайте резюме (+30%)
                    </p>
                  )}
                  {hasResume && resume && (!resume.skills || resume.skills.length < 3) && (
                    <p className="text-sm text-surface-600 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Добавьте навыки (+20%)
                    </p>
                  )}
                  {hasResume && resume && (!resume.experiences || resume.experiences.length === 0) && (
                    <p className="text-sm text-surface-600 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Добавьте опыт работы (+25%)
                    </p>
                  )}
                </div>
              )}

              <Link to="/profile">
                <Button variant="secondary" size="sm" className="w-full mt-4">
                  {hasResume ? 'Редактировать профиль' : 'Создать резюме'}
                </Button>
              </Link>
            </Card>
          )}

          {/* Quick Tips */}
          <Card hover={false}>
            <h3 className="font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Zap size={18} className="text-amber-500" />
              Советы
            </h3>
            <ul className="space-y-3 text-sm text-surface-600">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Добавьте фото для увеличения откликов на 40%
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Укажите ключевые навыки для лучшего мэтчинга
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Обновляйте резюме регулярно
              </li>
            </ul>
          </Card>

          {/* Add Vacancy for employer */}
          {!isWorker && (
            <Link to="/profile">
              <Card className="bg-accent-50 border-accent-200 cursor-pointer group" variant="glow">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center border border-accent-200 group-hover:bg-accent-200 transition-colors">
                    <Plus className="text-accent-600" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-surface-900">Добавить вакансию</h3>
                    <p className="text-sm text-surface-600">Найдите идеального кандидата</p>
                  </div>
                </div>
              </Card>
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  )
}
