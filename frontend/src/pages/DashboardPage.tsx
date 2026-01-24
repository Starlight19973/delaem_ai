import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, MessageCircle, User, TrendingUp, Users, Briefcase, ArrowRight, Plus, Flame, Zap, ChevronRight } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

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

  const stats = isWorker
    ? [
        { label: 'Просмотры резюме', value: '128', change: '+12%', positive: true },
        { label: 'Отклики', value: '15', change: '+5%', positive: true },
        { label: 'Мэтчи', value: '8', change: '+25%', positive: true },
        { label: 'Собеседования', value: '3', change: '+50%', positive: true },
      ]
    : [
        { label: 'Активные вакансии', value: '5', change: '+2', positive: true },
        { label: 'Просмотры', value: '456', change: '+18%', positive: true },
        { label: 'Кандидаты', value: '42', change: '+15%', positive: true },
        { label: 'Мэтчи', value: '12', change: '+33%', positive: true },
      ]

  const recentActivity = [
    { action: 'Новый мэтч', target: 'Яндекс - Frontend Developer', time: '5 мин назад', type: 'match' },
    { action: 'Просмотр', target: 'VK - Senior React Developer', time: '1 час назад', type: 'view' },
    { action: 'Сообщение', target: 'Тинькофф - Product Manager', time: '2 часа назад', type: 'message' },
  ]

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
            <Card variant="glass" className="relative overflow-hidden">
              {/* Subtle glow effect */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-accent-500/10 rounded-full blur-2xl" />

              <div className="relative">
                <p className="text-sm text-dark-300 mb-1">{stat.label}</p>
                <div className="flex items-end justify-between">
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <Badge variant={stat.positive ? 'success' : 'danger'} className="text-xs">
                    {stat.change}
                  </Badge>
                </div>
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
          <Card hover={false} variant="glass">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Zap size={20} className="text-accent-400" />
                Последняя активность
              </h2>
              <TrendingUp className="text-dark-400" size={20} />
            </div>

            <div className="space-y-3">
              {recentActivity.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-dark-700/50 rounded-xl hover:bg-dark-700 transition-colors border border-dark-600/50 hover:border-accent-500/20 cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        item.type === 'match'
                          ? 'bg-success-500/20 text-success-400 border border-success-500/30'
                          : item.type === 'message'
                          ? 'bg-accent-500/20 text-accent-400 border border-accent-500/30'
                          : 'bg-dark-600 text-dark-200 border border-dark-500'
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
                      <p className="font-medium text-white">{item.action}</p>
                      <p className="text-sm text-dark-300">{item.target}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-dark-400">{item.time}</span>
                    <ChevronRight size={18} className="text-dark-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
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
          <Card hover={false} variant="glass">
            <h3 className="font-semibold text-white mb-4">Заполненность профиля</h3>
            <div className="relative pt-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-accent-400">75%</span>
              </div>
              <div className="overflow-hidden h-2 rounded-full bg-dark-700">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '75%' }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-accent-500 to-amber-500 rounded-full shadow-glow-sm"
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

          {/* Add Vacancy/Resume */}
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
