import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, MessageCircle, User, TrendingUp, Users, Briefcase, ArrowRight, Plus } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const quickActions = isWorker
    ? [
        { to: '/swipe', label: 'Найти вакансию', icon: Search, color: 'from-primary-500 to-primary-600' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, color: 'from-secondary-500 to-secondary-600' },
        { to: '/profile', label: 'Мое резюме', icon: User, color: 'from-accent-500 to-accent-600' },
      ]
    : [
        { to: '/swipe', label: 'Найти кандидата', icon: Users, color: 'from-primary-500 to-primary-600' },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle, color: 'from-secondary-500 to-secondary-600' },
        { to: '/profile', label: 'Мои вакансии', icon: Briefcase, color: 'from-accent-500 to-accent-600' },
      ]

  const stats = isWorker
    ? [
        { label: 'Просмотры резюме', value: '128', change: '+12%' },
        { label: 'Отклики', value: '15', change: '+5%' },
        { label: 'Мэтчи', value: '8', change: '+25%' },
        { label: 'Собеседования', value: '3', change: '+50%' },
      ]
    : [
        { label: 'Активные вакансии', value: '5', change: '+2' },
        { label: 'Просмотры', value: '456', change: '+18%' },
        { label: 'Кандидаты', value: '42', change: '+15%' },
        { label: 'Мэтчи', value: '12', change: '+33%' },
      ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Привет, {user?.first_name}!
        </h1>
        <p className="text-gray-600 mt-2">
          {isWorker
            ? 'Найдите работу мечты сегодня'
            : 'Найдите идеального кандидата'
          }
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
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${action.color} p-6 text-white cursor-pointer`}
              >
                <div className="relative z-10">
                  <Icon size={32} className="mb-4" />
                  <h3 className="text-xl font-semibold">{action.label}</h3>
                </div>
                <div className="absolute right-0 bottom-0 opacity-20">
                  <Icon size={120} />
                </div>
              </motion.div>
            </Link>
          )
        })}
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.05 }}
          >
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <Badge variant="success">{stat.change}</Badge>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card hover={false}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Последняя активность</h2>
              <TrendingUp className="text-gray-400" size={20} />
            </div>

            <div className="space-y-4">
              {[
                { action: 'Новый мэтч', target: 'Яндекс - Frontend Developer', time: '5 мин назад', type: 'match' },
                { action: 'Просмотр', target: 'VK - Senior React Developer', time: '1 час назад', type: 'view' },
                { action: 'Сообщение', target: 'Тинькофф - Product Manager', time: '2 часа назад', type: 'message' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        item.type === 'match'
                          ? 'bg-success-100 text-success-600'
                          : item.type === 'message'
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {item.type === 'match' ? (
                        <Users size={18} />
                      ) : item.type === 'message' ? (
                        <MessageCircle size={18} />
                      ) : (
                        <Search size={18} />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{item.action}</p>
                      <p className="text-sm text-gray-500">{item.target}</p>
                    </div>
                  </div>
                  <span className="text-sm text-gray-400">{item.time}</span>
                </motion.div>
              ))}
            </div>

            <Button variant="ghost" className="w-full mt-4">
              Показать всё
              <ArrowRight className="ml-2" size={18} />
            </Button>
          </Card>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-6"
        >
          {/* Profile Completion */}
          <Card hover={false}>
            <h3 className="font-semibold mb-4">Заполненность профиля</h3>
            <div className="relative pt-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-primary-600">75%</span>
              </div>
              <div className="overflow-hidden h-2 rounded-full bg-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '75%' }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
                />
              </div>
            </div>
            <Link to="/profile">
              <Button variant="secondary" size="sm" className="w-full mt-4">
                Заполнить профиль
              </Button>
            </Link>
          </Card>

          {/* Quick Tips */}
          <Card hover={false}>
            <h3 className="font-semibold mb-4">Советы</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-primary-500">•</span>
                Добавьте фото для увеличения откликов на 40%
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-500">•</span>
                Укажите ключевые навыки для лучшего мэтчинга
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-500">•</span>
                Обновляйте резюме регулярно
              </li>
            </ul>
          </Card>

          {/* Add Vacancy/Resume */}
          {!isWorker && (
            <Link to="/profile">
              <Card className="bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Plus className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold">Добавить вакансию</h3>
                    <p className="text-sm text-gray-500">Найдите идеального кандидата</p>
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
