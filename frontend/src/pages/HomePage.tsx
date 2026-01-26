import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Users, Briefcase, MessageCircle, Sparkles, CheckCircle, Zap, Target, Star } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

export default function HomePage() {
  const features = [
    {
      icon: Sparkles,
      title: 'AI-подбор',
      description: 'Умный алгоритм анализирует резюме и вакансии для идеального совпадения',
      color: 'bg-accent-50 text-accent-600',
    },
    {
      icon: Zap,
      title: 'Свайп-механика',
      description: 'Удобный интерфейс для быстрого просмотра кандидатов и вакансий',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: MessageCircle,
      title: 'Встроенный чат',
      description: 'Общайтесь напрямую после взаимного интереса',
      color: 'bg-success-50 text-success-600',
    },
    {
      icon: Target,
      title: 'Аналитика',
      description: 'Отслеживайте статистику просмотров и откликов',
      color: 'bg-blue-50 text-blue-600',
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
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4 bg-white">
        {/* Subtle gradient accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-accent-50 via-accent-50/50 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none" />

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Floating Badge */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-full border border-surface-200 text-accent-600 text-sm font-medium mb-8 shadow-soft"
            >
              <Sparkles size={16} />
              <span>Новый подход к поиску работы</span>
              <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
            </motion.div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight text-surface-900 font-display">
              Найди
              <span className="gradient-text"> идеальную </span>
              <br />
              работу или сотрудника
            </h1>

            <p className="text-xl text-surface-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              <span className="text-surface-900 font-medium">Delaem</span> — платформа, где работодатели и соискатели находят друг друга.
              <span className="text-accent-600 font-medium"> Свайп-механика + AI-анализ</span> = идеальный мэтч.
            </p>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center"
            >
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-12 py-4 bg-accent-500 hover:bg-accent-600 rounded-2xl text-white text-lg font-semibold shadow-button hover:shadow-button-hover transition-all duration-200 flex items-center gap-2"
                >
                  Начать
                  <ArrowRight size={20} />
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="relative group"
              >
                <div className="text-center p-6 rounded-2xl bg-white border border-surface-200 shadow-soft transition-all duration-300 group-hover:shadow-card group-hover:border-surface-300">
                  <div className="text-4xl md:text-5xl font-bold gradient-text mb-2 font-display">
                    {stat.value}
                  </div>
                  <div className="text-surface-600 font-medium">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-surface-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Почему выбирают <span className="gradient-text">Delaem</span>
            </h2>
            <p className="text-surface-600 text-lg max-w-2xl mx-auto">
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
                  <Card className="h-full group">
                    <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-5`}>
                      <Icon size={26} />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-surface-900">{feature.title}</h3>
                    <p className="text-surface-600 leading-relaxed">{feature.description}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">Как это работает</h2>
            <p className="text-surface-600 text-lg">Три простых шага к идеальной работе</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Briefcase,
                title: 'Создайте профиль',
                description: 'Заполните резюме или добавьте вакансию с описанием требований',
                color: 'bg-accent-50 text-accent-600 border-accent-200',
              },
              {
                step: '02',
                icon: Users,
                title: 'Свайпайте',
                description: 'Просматривайте подходящие варианты и отмечайте понравившиеся',
                color: 'bg-amber-50 text-amber-600 border-amber-200',
              },
              {
                step: '03',
                icon: CheckCircle,
                title: 'Общайтесь',
                description: 'При взаимном интересе начните диалог во встроенном чате',
                color: 'bg-success-50 text-success-600 border-success-200',
              },
            ].map((item, index) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  {/* Step number background */}
                  <div className="absolute -top-8 -left-4 text-[120px] font-bold text-surface-100 select-none pointer-events-none font-display">
                    {item.step}
                  </div>

                  <Card className="relative">
                    <div className={`relative w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mb-6 border`}>
                      <Icon size={28} />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-surface-900">{item.title}</h3>
                    <p className="text-surface-600">{item.description}</p>
                  </Card>

                  {/* Connecting line */}
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-px bg-surface-300" />
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Testimonials/Trust Section */}
      <section className="py-24 px-4 bg-surface-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Нам <span className="gradient-text">доверяют</span>
            </h2>
            <p className="text-surface-600 text-lg">Тысячи компаний и соискателей уже с нами</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Алексей М.', role: 'Frontend Developer', text: 'Нашел работу мечты за 2 недели! Свайп-механика делает процесс поиска гораздо приятнее.', rating: 5 },
              { name: 'Мария К.', role: 'HR Manager', text: 'Отличная платформа для поиска кандидатов. AI-подбор действительно работает!', rating: 5 },
              { name: 'Дмитрий С.', role: 'Product Manager', text: 'Удобный интерфейс и быстрый отклик от работодателей. Рекомендую!', rating: 5 },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} size={18} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-surface-700 mb-6 leading-relaxed">"{testimonial.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center text-white font-semibold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{testimonial.name}</p>
                      <p className="text-sm text-surface-500">{testimonial.role}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-surface-200 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center">
                <svg className="text-white w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                </svg>
              </div>
              <span className="text-xl font-bold gradient-text">Delaem</span>
            </div>

            <p className="text-surface-500">&copy; 2024 Delaem. Все права защищены.</p>

            <div className="flex gap-6">
              <a href="#" className="text-surface-500 hover:text-accent-600 transition-colors font-medium">О нас</a>
              <a href="#" className="text-surface-500 hover:text-accent-600 transition-colors font-medium">Контакты</a>
              <a href="#" className="text-surface-500 hover:text-accent-600 transition-colors font-medium">Политика</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
