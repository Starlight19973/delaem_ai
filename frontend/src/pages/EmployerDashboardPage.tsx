import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Users, MessageCircle, Briefcase, Plus, Zap,
  ChevronRight, MapPin, DollarSign, Building2
} from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'
import { vacanciesApi, EMPLOYMENT_TYPE_LABELS } from '../services/api'
import type { Vacancy } from '../types'

export default function EmployerDashboardPage() {
  const { user } = useAuthStore()
  const [vacancies, setVacancies] = useState<Vacancy[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVacancies()
  }, [])

  const loadVacancies = async () => {
    try {
      const res = await vacanciesApi.getMyVacancies()
      setVacancies(res.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const activeCount = vacancies.filter(v => v.is_active).length

  const quickActions = [
    { to: '/swipe', label: 'Найти кандидата', icon: Users, color: 'bg-accent-500' },
    { to: '/messages', label: 'Сообщения', icon: MessageCircle, color: 'bg-amber-500' },
    { to: '/profile', label: 'Создать вакансию', icon: Plus, color: 'bg-emerald-500' },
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-surface-900">
          Привет, <span className="gradient-text">{user?.first_name}</span>!
        </h1>
        <p className="text-surface-600 mt-1">
          Управляйте вакансиями и находите лучших кандидатов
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
            <Link key={action.to + action.label} to={action.to}>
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

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left — My Vacancies */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-surface-900 flex items-center gap-2">
              <Briefcase size={20} className="text-accent-600" />
              Мои вакансии
              {vacancies.length > 0 && (
                <span className="text-surface-500 text-base font-normal">
                  ({activeCount} активн{activeCount === 1 ? 'ая' : activeCount < 5 ? 'ые' : 'ых'})
                </span>
              )}
            </h2>
            {vacancies.length > 0 && (
              <Link to="/profile">
                <Button variant="ghost" size="sm">
                  Все вакансии
                  <ChevronRight size={16} className="ml-1" />
                </Button>
              </Link>
            )}
          </div>

          {vacancies.length === 0 ? (
            <Card variant="gradient" className="text-center py-12">
              <div className="w-20 h-20 bg-accent-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-accent-200">
                <Briefcase className="text-accent-600" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-surface-900 mb-3">
                У вас ещё нет вакансий
              </h2>
              <p className="text-surface-600 mb-8 max-w-md mx-auto">
                Создайте первую вакансию, чтобы кандидаты могли найти вашу компанию
              </p>
              <Link to="/profile">
                <Button size="lg">
                  <Plus size={20} className="mr-2" />
                  Создать вакансию
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {vacancies.slice(0, 5).map((v, i) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                >
                  <Card hover>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-surface-900 truncate">{v.title}</h3>
                          <Badge
                            variant={v.is_active ? 'success' : 'secondary'}
                            className="text-xs flex-shrink-0"
                          >
                            {v.is_active ? 'Активна' : 'Неактивна'}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm">
                          {(v.salary_min || v.salary_max) && (
                            <span className="flex items-center gap-1 text-surface-600">
                              <DollarSign size={14} className="text-accent-600" />
                              {v.salary_min?.toLocaleString()}
                              {v.salary_max ? ` — ${v.salary_max.toLocaleString()}` : ''} &#8381;
                            </span>
                          )}
                          {v.city && (
                            <span className="flex items-center gap-1 text-surface-600">
                              <MapPin size={14} className="text-accent-600" />
                              {v.city}
                            </span>
                          )}
                          {v.employment_type && (
                            <span className="text-surface-500">
                              {EMPLOYMENT_TYPE_LABELS[v.employment_type] || v.employment_type}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link to="/profile" className="flex-shrink-0">
                        <Button variant="secondary" size="sm">
                          Изменить
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </motion.div>
              ))}

              {vacancies.length > 5 && (
                <Link to="/profile" className="block text-center pt-2">
                  <Button variant="ghost" size="sm">
                    Ещё {vacancies.length - 5} вакансий
                    <ChevronRight size={16} className="ml-1" />
                  </Button>
                </Link>
              )}

              <Link to="/profile">
                <Card
                  className="bg-accent-50 border-accent-200 cursor-pointer group mt-4"
                  variant="glow"
                >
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
            </div>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-6"
        >
          {/* Company Card */}
          <Card hover={false}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-accent-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-button">
                {user?.company_name?.charAt(0) || user?.first_name?.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-surface-900 truncate">
                  {user?.company_name || `${user?.first_name} ${user?.last_name}`}
                </h3>
                <p className="text-surface-500 text-sm truncate">{user?.email}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              {user?.city && (
                <div className="flex items-center gap-2 text-surface-600">
                  <MapPin size={14} className="text-accent-600 flex-shrink-0" />
                  {user.city}
                </div>
              )}
              {user?.company_website && (
                <div className="flex items-center gap-2 text-surface-600">
                  <Building2 size={14} className="text-accent-600 flex-shrink-0" />
                  <span className="truncate">{user.company_website}</span>
                </div>
              )}
            </div>
            <Link to="/profile">
              <Button variant="secondary" size="sm" className="w-full mt-4">
                Редактировать профиль
              </Button>
            </Link>
          </Card>

          {/* Stats */}
          {vacancies.length > 0 && (
            <Card hover={false}>
              <h3 className="font-semibold text-surface-900 mb-4">Статистика</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-surface-50 rounded-xl border border-surface-200 text-center">
                  <p className="text-2xl font-bold text-accent-600">{vacancies.length}</p>
                  <p className="text-surface-500 text-xs mt-1">Всего вакансий</p>
                </div>
                <div className="p-3 bg-surface-50 rounded-xl border border-surface-200 text-center">
                  <p className="text-2xl font-bold text-success-600">{activeCount}</p>
                  <p className="text-surface-500 text-xs mt-1">Активных</p>
                </div>
              </div>
            </Card>
          )}

          {/* Tips */}
          <Card hover={false}>
            <h3 className="font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Zap size={18} className="text-amber-500" />
              Советы
            </h3>
            <ul className="space-y-3 text-sm text-surface-600">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Подробно описывайте вакансию — это повышает качество откликов
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Укажите зарплатную вилку для привлечения большего числа кандидатов
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 flex-shrink-0" />
                Отвечайте кандидатам оперативно — это повышает шансы на найм
              </li>
            </ul>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
