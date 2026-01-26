import { motion } from 'framer-motion'
import { Flame, Zap, Shield, Heart, Users, Target, Sparkles, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'

export default function AboutPage() {
  const values = [
    {
      icon: Zap,
      title: 'Скорость',
      description: 'Мы ценим время соискателей и работодателей. Никаких бесконечных анкет и недель ожидания.',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Shield,
      title: 'Прозрачность',
      description: 'Честные условия, понятные алгоритмы, никаких скрытых платежей. Мы объясняем, почему предложили именно эту вакансию.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Heart,
      title: 'Равные возможности',
      description: 'Наш алгоритм оценивает навыки и опыт, а не пол, возраст или фотографию. Мы стремимся к честному рынку труда.',
      color: 'bg-success-50 text-success-600',
    },
    {
      icon: Shield,
      title: 'Безопасность данных',
      description: 'Персональные данные пользователей защищены в соответствии с 152-ФЗ. Мы не передаём информацию третьим лицам без вашего согласия.',
      color: 'bg-accent-50 text-accent-600',
    },
  ]

  const steps = [
    {
      number: '01',
      title: 'Создайте профиль',
      description: 'Соискатель заполняет резюме, работодатель — карточку вакансии. Наш ИИ-ассистент поможет структурировать информацию.',
    },
    {
      number: '02',
      title: 'Получайте подборки',
      description: 'Алгоритм анализирует ваш профиль и показывает только релевантные варианты — никакого информационного шума.',
    },
    {
      number: '03',
      title: 'Свайпайте',
      description: 'Листайте карточки вакансий или кандидатов. Вправо — интересно, влево — пропустить.',
    },
    {
      number: '04',
      title: 'Общайтесь',
      description: 'При взаимном интересе открывается чат. Договаривайтесь о собеседовании напрямую, без посредников.',
    },
  ]

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative pt-20 pb-16 px-4 bg-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-accent-50 via-accent-50/50 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none" />

        <div className="max-w-4xl mx-auto relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-full border border-surface-200 text-accent-600 text-sm font-medium mb-8 shadow-soft">
              <Flame size={16} />
              <span>О платформе</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-surface-900 font-display">
              О платформе <span className="gradient-text">Delaem</span>
            </h1>

            <p className="text-xl text-surface-600 max-w-3xl mx-auto leading-relaxed">
              Delaem — платформа нового поколения для поиска работы и подбора кандидатов.
              Мы объединили лучшее из классических job-платформ и современных механик:
              умный подбор, свайпы и мгновенные мэтчи.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Проблема и решение */}
      <section className="py-20 px-4 bg-surface-50">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-surface-900 font-display text-center">
              Почему мы это создали
            </h2>

            <div className="grid md:grid-cols-2 gap-8 mt-10">
              <Card className="border-red-100">
                <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-4">
                  <Target size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-surface-900">Проблема</h3>
                <p className="text-surface-600 leading-relaxed">
                  Традиционный поиск работы — это десятки откликов без ответа, бесконечное
                  просматривание нерелевантных вакансий и недели ожидания. Работодатели,
                  в свою очередь, тонут в потоке неподходящих резюме.
                </p>
              </Card>

              <Card className="border-green-100">
                <div className="w-12 h-12 bg-success-50 text-success-600 rounded-2xl flex items-center justify-center mb-4">
                  <Sparkles size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-surface-900">Решение</h3>
                <p className="text-surface-600 leading-relaxed">
                  Delaem использует интеллектуальный алгоритм матчинга, который подбирает
                  вакансии и кандидатов по реальной совместимости — навыкам, опыту, зарплатным
                  ожиданиям и предпочтениям. А механика свайпов делает процесс быстрым и понятным.
                </p>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Как это работает */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-surface-900 font-display">
              Как работает <span className="gradient-text">Delaem</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="absolute -top-6 -left-2 text-[80px] font-bold text-surface-100 select-none pointer-events-none font-display">
                  {step.number}
                </div>
                <Card className="relative pt-8">
                  <h3 className="text-lg font-semibold mb-2 text-surface-900">{step.title}</h3>
                  <p className="text-surface-600 text-sm leading-relaxed">{step.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Наши ценности */}
      <section className="py-20 px-4 bg-surface-50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-surface-900 font-display">
              Что для нас важно
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <div className={`w-12 h-12 ${value.color} rounded-2xl flex items-center justify-center mb-4`}>
                      <Icon size={24} />
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-surface-900">{value.title}</h3>
                    <p className="text-surface-600 leading-relaxed">{value.description}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Команда */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-surface-900 font-display">
              Команда <span className="gradient-text">Delaem</span>
            </h2>
            <p className="text-surface-600 text-lg mb-10 max-w-2xl mx-auto">
              Мы — команда разработчиков, дизайнеров и HR-специалистов, которые верят,
              что поиск работы может быть удобным и даже приятным. Платформа создаётся
              в России для российского рынка труда.
            </p>

            <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
              {[
                { name: 'Основатель', role: 'CEO' },
                { name: 'Техлид', role: 'CTO' },
                { name: 'Продукт', role: 'Head of Product' },
              ].map((member, index) => (
                <motion.div
                  key={member.role}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-accent-500 flex items-center justify-center text-white text-xl font-bold mb-3">
                    <Users size={24} />
                  </div>
                  <p className="font-medium text-surface-900 text-sm">{member.name}</p>
                  <p className="text-surface-500 text-xs">{member.role}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-surface-50">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-surface-900 font-display">
              Готовы попробовать?
            </h2>
            <p className="text-surface-600 text-lg mb-8">
              Зарегистрируйтесь бесплатно и найдите работу мечты — или идеального кандидата — уже сегодня.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 bg-accent-500 hover:bg-accent-600 rounded-2xl text-white font-semibold shadow-button hover:shadow-button-hover transition-all duration-200 flex items-center gap-2"
                >
                  Начать поиск
                  <ArrowRight size={18} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
