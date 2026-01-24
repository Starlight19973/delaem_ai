import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, MessageCircle, User, Users, Briefcase, Plus, Flame, Zap, ChevronRight, FileText, Upload, Sparkles } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useAuthStore } from '../store/authStore'
import { resumesApi } from '../services/api'

interface Resume {
  id: number
  title: string
  desired_position: string | null
  skills: Array<{ id: number; name: string; level: string | null }>
  experiences: Array<{ id: number; company_name: string; position: string }>
  education: Array<{ id: number; institution: string; degree: string | null }>
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const [resume, setResume] = useState<Resume | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasResume, setHasResume] = useState(false)

  // Загрузка резюме для worker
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

  // Расчёт заполненности профиля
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
        { to: '/swipe', label: 'Найти вакансию', icon: Search, gradient: 'from-accent-500 to-amber-500' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, gradient: 'from-amber-500 to-accent-600' },
        { to: '/profile', label: 'Мое резюме', icon: User, gradient: 'from-accent-600 to-amber-600' },
      ]
    : [
        { to: '/swipe', label: 'Найти кандидата', icon: Users, gradient: 'from-accent-500 to-amber-500' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, gradient: 'from-amber-500 to-accent-600' },
        { to: '/profile', label: 'Мои вакансии', icon: Briefcase, gradient: 'from-accent-600 to-amber-600' },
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

  // Worker без резюме - только CTA создать резюме на всю страницу
  if (isWorker && !hasResume) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
            >
              <Flame className="text-accent-500" size={32} />
            </motion.div>
            <h1 className="text-3xl font-bold text-white">
              Привет, <span className="gradient-text">{user?.first_name}</span>!
            </h1>
          </div>
          <p className="text-dark-200">
            Давайте создадим ваше резюме и начнём поиск работы
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="gradient" className="relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>

            <div className="relative z-10 text-center py-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-24 h-24 bg-gradient-to-br from-accent-500 to-amber-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-glow"
              >
                <FileText className="text-white" size={48} />
              </motion.div>

              <h2 className="text-3xl font-bold text-white mb-4">
                Создайте своё резюме
              </h2>
              <p className="text-dark-200 mb-8 max-w-lg mx-auto text-lg">
                Заполните профиль, чтобы работодатели могли найти вас и начните свайпать вакансии мечты
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/profile">
                  <Button size="lg" glow className="w-full sm:w-auto text-lg px-8 py-4">
                    <Plus size={24} className="mr-2" />
                    Создать резюме
                  </Button>
                </Link>
                <Button variant="secondary" size="lg" className="w-full sm:w-auto text-lg px-8 py-4" disabled>
                  <Upload size={24} className="mr-2" />
                  Загрузить PDF
                  <span className="ml-2 text-xs bg-dark-600 px-2 py-0.5 rounded-full">скоро</span>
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
                  },
                  {
                    icon: Zap,
                    title: 'AI подберёт вакансии',
                    description: 'Умный алгоритм найдёт подходящие предложения',
                  },
                  {
                    icon: Search,
                    title: 'Свайпайте и находите',
                    description: 'Лайкните вакансию — и ждите мэтч от работодателя',
                  },
                ].map((tip, index) => {
                  const Icon = tip.icon
                  return (
                    <motion.div
                      key={tip.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="p-6 bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-dark-600/50"
                    >
                      <div className="w-12 h-12 bg-accent-500/20 rounded-xl flex items-center justify-center mb-4">
                        <Icon size={24} className="text-accent-400" />
                      </div>
                      <h3 className="font-semibold text-white mb-2">{tip.title}</h3>
                      <p className="text-dark-300 text-sm">{tip.description}</p>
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
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
          >
            <Flame className="text-accent-500" size={28} />
          </motion.div>
          <h1 className="text-3xl font-bold text-white">
            Привет, <span className="gradient-text">{user?.first_name}</span>!
          </h1>
        </div>
        <p className="text-dark-200">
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
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${action.gradient} p-6 cursor-pointer shadow-glow-sm hover:shadow-glow transition-all duration-300`}
              >
                {/* Pattern overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
                  }} />
                </div>

                <div className="relative z-10">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    {action.label}
                    <ChevronRight size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                </div>

                {/* Large background icon */}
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
        {/* Left column - Tips or Resume preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          {isWorker && hasResume && resume ? (
            // Превью резюме
            <Card hover={false} variant="glass">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <FileText size={20} className="text-accent-400" />
                  Ваше резюме
                </h2>
                <Link to="/profile">
                  <Button variant="ghost" size="sm">
                    Редактировать
                  </Button>
                </Link>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-dark-700/50 rounded-xl border border-dark-600/50">
                  <h3 className="font-semibold text-white mb-1">{resume.title || 'Без названия'}</h3>
                  {resume.desired_position && (
                    <p className="text-dark-300">{resume.desired_position}</p>
                  )}
                </div>

                {resume.skills && resume.skills.length > 0 && (
                  <div className="p-4 bg-dark-700/50 rounded-xl border border-dark-600/50">
                    <h4 className="text-sm text-dark-300 mb-2">Навыки</h4>
                    <div className="flex flex-wrap gap-2">
                      {resume.skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill.id}
                          className="px-3 py-1 bg-accent-500/20 text-accent-400 rounded-full text-sm border border-accent-500/30"
                        >
                          {skill.name}
                        </span>
                      ))}
                      {resume.skills.length > 5 && (
                        <span className="px-3 py-1 bg-dark-600 text-dark-300 rounded-full text-sm">
                          +{resume.skills.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {resume.experiences && resume.experiences.length > 0 && (
                  <div className="p-4 bg-dark-700/50 rounded-xl border border-dark-600/50">
                    <h4 className="text-sm text-dark-300 mb-2">Последний опыт</h4>
                    <p className="font-medium text-white">{resume.experiences[0].position}</p>
                    <p className="text-dark-400">{resume.experiences[0].company_name}</p>
                  </div>
                )}
              </div>
            </Card>
          ) : (
            // Советы для новых пользователей
            <Card hover={false} variant="glass">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles size={20} className="text-amber-400" />
                <h2 className="text-xl font-semibold text-white">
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
                      className="flex items-start gap-4 p-4 bg-dark-700/50 rounded-xl border border-dark-600/50"
                    >
                      <div className="w-10 h-10 bg-accent-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon size={20} className="text-accent-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-white mb-1">{tip.title}</h3>
                        <p className="text-sm text-dark-300">{tip.description}</p>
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
            <Card hover={false} variant="glass">
              <h3 className="font-semibold text-white mb-4">Заполненность профиля</h3>
              <div className="relative pt-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-accent-400">{profileCompletion}%</span>
                </div>
                <div className="overflow-hidden h-2 rounded-full bg-dark-700">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${profileCompletion}%` }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-accent-500 to-amber-500 rounded-full shadow-glow-sm"
                  />
                </div>
              </div>

              {profileCompletion < 100 && (
                <div className="mt-4 space-y-2">
                  {!hasResume && (
                    <p className="text-sm text-dark-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Создайте резюме (+30%)
                    </p>
                  )}
                  {hasResume && resume && (!resume.skills || resume.skills.length < 3) && (
                    <p className="text-sm text-dark-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Добавьте навыки (+20%)
                    </p>
                  )}
                  {hasResume && resume && (!resume.experiences || resume.experiences.length === 0) && (
                    <p className="text-sm text-dark-300 flex items-center gap-2">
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
          <Card hover={false} variant="glass">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Zap size={18} className="text-amber-400" />
              Советы
            </h3>
            <ul className="space-y-3 text-sm text-dark-200">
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
              <Card className="bg-gradient-to-br from-accent-500/10 to-amber-500/10 border-accent-500/30 cursor-pointer group" variant="glow">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-accent-500/20 rounded-xl flex items-center justify-center border border-accent-500/30 group-hover:bg-accent-500/30 transition-colors">
                    <Plus className="text-accent-400" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Добавить вакансию</h3>
                    <p className="text-sm text-dark-300">Найдите идеального кандидата</p>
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
