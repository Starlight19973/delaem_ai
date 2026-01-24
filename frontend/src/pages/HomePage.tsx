import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Users, Briefcase, MessageCircle, Sparkles, CheckCircle, Flame, Zap, Target, Star } from 'lucide-react'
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
      icon: Zap,
      title: 'Свайп-механика',
      description: 'Удобный интерфейс для быстрого просмотра кандидатов и вакансий',
    },
    {
      icon: MessageCircle,
      title: 'Встроенный чат',
      description: 'Общайтесь напрямую после взаимного интереса',
    },
    {
      icon: Target,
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
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-bg blob-1" />
        <div className="blob-bg blob-2" />
        <div className="blob-bg blob-3" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4">
        <div className="max-w-7xl mx-auto">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-dark-800/80 backdrop-blur-xl rounded-full border border-accent-500/30 text-accent-400 text-sm font-medium mb-8 shadow-glow-sm"
            >
              <Flame size={16} className="animate-pulse" />
              <span>Новый подход к поиску работы</span>
              <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
            </motion.div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Найди
              <span className="gradient-text glow-text"> идеальную </span>
              <br />
              работу или сотрудника
            </h1>

            <p className="text-xl text-dark-200 mb-10 max-w-2xl mx-auto leading-relaxed">
              <span className="text-white font-medium">Delaem</span> — платформа, где работодатели и соискатели находят друг друга.
              <span className="text-accent-400"> Свайп-механика + AI-анализ</span> = идеальный мэтч.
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
                  className="relative px-12 py-4 bg-gradient-to-r from-accent-500 to-amber-500 rounded-2xl text-white text-lg font-semibold shadow-glow hover:shadow-glow-lg transition-all duration-300 overflow-hidden group"
                >
                  {/* Animated shine effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
                    initial={{ x: '-200%' }}
                    animate={{ x: '200%' }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'linear', repeatDelay: 1 }}
                  />

                  {/* Pulse ring */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl border-2 border-accent-400"
                    initial={{ scale: 1, opacity: 0.5 }}
                    animate={{ scale: 1.1, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />

                  <span className="relative z-10 flex items-center gap-2">
                    Начать
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </span>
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
                <div className="text-center p-6 rounded-2xl bg-dark-800/50 backdrop-blur-xl border border-dark-600/50 transition-all duration-500 group-hover:border-accent-500/30 group-hover:shadow-glow-sm">
                  <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                    {stat.value}
                  </div>
                  <div className="text-dark-200">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 relative">
        {/* Section background */}
        <div className="absolute inset-0 bg-dark-800/30 backdrop-blur-sm" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Почему выбирают <span className="gradient-text">Delaem</span>
            </h2>
            <p className="text-dark-200 text-lg max-w-2xl mx-auto">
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
                  <Card className="h-full group" variant="glass">
                    <div className="relative w-14 h-14 bg-gradient-to-br from-accent-500 to-amber-500 rounded-2xl flex items-center justify-center mb-5 shadow-glow-sm group-hover:shadow-glow transition-shadow duration-500">
                      <Icon className="text-white" size={26} />
                      {/* Floating particles */}
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-opacity" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                    <p className="text-dark-200 leading-relaxed">{feature.description}</p>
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
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Как это работает</h2>
            <p className="text-dark-200 text-lg">Три простых шага к идеальной работе</p>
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
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  {/* Step number background */}
                  <div className="absolute -top-8 -left-4 text-[120px] font-bold text-dark-800/50 select-none pointer-events-none">
                    {item.step}
                  </div>

                  <Card className="relative" variant="gradient">
                    <div className="relative w-16 h-16 bg-dark-700 rounded-2xl flex items-center justify-center mb-6 border border-accent-500/30">
                      <Icon className="text-accent-400" size={28} />
                      {/* Glow ring on hover */}
                      <div className="absolute inset-0 rounded-2xl border border-accent-500/50 opacity-0 hover:opacity-100 transition-opacity animate-pulse" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-white">{item.title}</h3>
                    <p className="text-dark-200">{item.description}</p>
                  </Card>

                  {/* Connecting line */}
                  {index < 2 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-px bg-gradient-to-r from-accent-500/50 to-transparent" />
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Testimonials/Trust Section */}
      <section className="py-24 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark-800/30 to-transparent" />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Нам <span className="gradient-text">доверяют</span>
            </h2>
            <p className="text-dark-200 text-lg">Тысячи компаний и соискателей уже с нами</p>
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
                <Card variant="glass" className="h-full">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} size={18} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-dark-100 mb-6 leading-relaxed">"{testimonial.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-500 to-amber-500 flex items-center justify-center text-white font-semibold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-white">{testimonial.name}</p>
                      <p className="text-sm text-dark-300">{testimonial.role}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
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
            <div className="relative overflow-hidden rounded-3xl">
              {/* Gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent-500 via-accent-600 to-amber-600" />

              {/* Pattern overlay */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }} />
              </div>

              {/* Glow effects */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-white/20 blur-3xl" />

              <div className="relative z-10 text-center p-12 md:p-16">
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-8"
                >
                  <Flame className="text-white" size={40} />
                </motion.div>

                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Готовы начать?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                  Присоединяйтесь к тысячам пользователей, которые уже нашли идеальную работу или сотрудника
                </p>
                <Link to="/register">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white text-accent-600 hover:bg-white/90 shadow-xl hover:shadow-2xl"
                  >
                    Создать аккаунт бесплатно
                    <ArrowRight className="ml-2" size={20} />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-dark-700">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-accent-500 to-amber-500 rounded-xl flex items-center justify-center">
                <Flame className="text-white" size={20} />
              </div>
              <span className="text-xl font-bold gradient-text">Delaem</span>
            </div>

            <p className="text-dark-300">© 2024 Delaem. Все права защищены.</p>

            <div className="flex gap-6">
              <a href="#" className="text-dark-300 hover:text-accent-400 transition-colors">О нас</a>
              <a href="#" className="text-dark-300 hover:text-accent-400 transition-colors">Контакты</a>
              <a href="#" className="text-dark-300 hover:text-accent-400 transition-colors">Политика</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
