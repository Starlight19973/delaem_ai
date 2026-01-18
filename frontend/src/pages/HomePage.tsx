import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Users, Briefcase, MessageCircle, Sparkles, CheckCircle, TrendingUp } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

export default function HomePage() {
  const features = [
    {
      icon: Sparkles,
      title: 'AI-подбор',
      description: 'Умный алгоритм анализирует резюме и вакансии для идеального совпадения',
    },
    {
      icon: Users,
      title: 'Свайп-механика',
      description: 'Удобный интерфейс для быстрого просмотра кандидатов и вакансий',
    },
    {
      icon: MessageCircle,
      title: 'Встроенный чат',
      description: 'Общайтесь напрямую после взаимного интереса',
    },
    {
      icon: TrendingUp,
      title: 'Аналитика',
      description: 'Отслеживайте статистику просмотров и откликов',
    },
  ]

  const stats = [
    { value: '50K+', label: 'Активных резюме' },
    { value: '10K+', label: 'Компаний' },
    { value: '95%', label: 'Успешных мэтчей' },
    { value: '24ч', label: 'Среднее время отклика' },
  ]

  return (
    <div className="relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-bg blob-1" />
        <div className="blob-bg blob-2" />
        <div className="blob-bg blob-3" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-full text-primary-700 text-sm font-medium mb-8"
            >
              <Sparkles size={16} />
              Новый подход к поиску работы
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Найди
              <span className="gradient-text"> идеальную </span>
              работу или сотрудника
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Delaem — платформа, где работодатели и соискатели находят друг друга.
              Свайп-механика + AI-анализ = идеальный мэтч.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Начать бесплатно
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Уже есть аккаунт
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">
              Почему выбирают <span className="gradient-text">Delaem</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Современные технологии для эффективного поиска работы и сотрудников
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="text-white" size={24} />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">Как это работает</h2>
            <p className="text-gray-600 text-lg">Три простых шага к идеальной работе</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Briefcase,
                title: 'Создайте профиль',
                description: 'Заполните резюме или добавьте вакансию с описанием требований',
              },
              {
                step: '02',
                icon: Users,
                title: 'Свайпайте',
                description: 'Просматривайте подходящие варианты и отмечайте понравившиеся',
              },
              {
                step: '03',
                icon: CheckCircle,
                title: 'Общайтесь',
                description: 'При взаимном интересе начните диалог во встроенном чате',
              },
            ].map((item, index) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  <div className="absolute -top-4 -left-4 text-8xl font-bold text-gray-100 -z-10">
                    {item.step}
                  </div>
                  <Card>
                    <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center mb-6">
                      <Icon className="text-primary-600" size={28} />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Card className="bg-gradient-to-br from-primary-600 to-secondary-600 text-white text-center p-12">
              <h2 className="text-4xl font-bold mb-4">
                Готовы начать?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Присоединяйтесь к тысячам пользователей, которые уже нашли идеальную работу или сотрудника
              </p>
              <Link to="/register">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white text-primary-600 hover:bg-gray-50"
                >
                  Создать аккаунт бесплатно
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </Link>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-gray-100">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          <p>© 2024 Delaem. Все права защищены.</p>
        </div>
      </footer>
    </div>
  )
}
