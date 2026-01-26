import { motion } from 'framer-motion'
import { Mail, Phone, Clock, MapPin, Send, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

export default function ContactsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: '',
  })
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitted(true)
    setTimeout(() => setIsSubmitted(false), 3000)
    setFormData({ name: '', email: '', subject: 'general', message: '' })
  }

  const contacts = [
    {
      icon: Mail,
      title: 'Общие вопросы',
      value: 'info@delaem.ru',
      color: 'bg-accent-50 text-accent-600',
    },
    {
      icon: MessageCircle,
      title: 'Техническая поддержка',
      value: 'support@delaem.ru',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Phone,
      title: 'Для работодателей',
      value: 'business@delaem.ru',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Mail,
      title: 'Для прессы и СМИ',
      value: 'press@delaem.ru',
      color: 'bg-success-50 text-success-600',
    },
  ]

  const socials = [
    { name: 'Telegram', url: '#', handle: 't.me/delaem_ru' },
    { name: 'VK', url: '#', handle: 'vk.com/delaem_ru' },
    { name: 'YouTube', url: '#', handle: 'youtube.com/@delaem_ru' },
  ]

  const faq = [
    {
      question: 'Как удалить аккаунт?',
      answer: 'Перейдите в Настройки → Аккаунт → Удалить аккаунт. Все данные будут удалены в течение 30 дней в соответствии с 152-ФЗ.',
    },
    {
      question: 'Как связаться с работодателем?',
      answer: 'Чат открывается автоматически при взаимном мэтче. Свайпните вправо на интересующую вакансию и дождитесь ответного интереса.',
    },
    {
      question: 'Платформа бесплатная?',
      answer: 'Базовый функционал бесплатен для соискателей. Работодателям доступны бесплатный и премиум-тарифы.',
    },
  ]

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative pt-20 pb-12 px-4 bg-white">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-accent-50 via-accent-50/50 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none" />

        <div className="max-w-4xl mx-auto relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-surface-900 font-display">
              Контакты
            </h1>
            <p className="text-xl text-surface-600 max-w-2xl mx-auto">
              Мы всегда открыты для обратной связи, предложений и сотрудничества
            </p>
          </motion.div>
        </div>
      </section>

      {/* Контакты */}
      <section className="py-16 px-4 bg-surface-50">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contacts.map((contact, index) => {
              const Icon = contact.icon
              return (
                <motion.div
                  key={contact.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full text-center">
                    <div className={`w-12 h-12 ${contact.color} rounded-2xl flex items-center justify-center mb-4 mx-auto`}>
                      <Icon size={22} />
                    </div>
                    <h3 className="font-semibold text-surface-900 mb-1">{contact.title}</h3>
                    <p className="text-accent-600 text-sm font-medium">{contact.value}</p>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8"
          >
            <Card>
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-surface-100 text-surface-600 rounded-2xl flex items-center justify-center">
                    <Clock size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-surface-900">Режим работы поддержки</h3>
                    <p className="text-surface-600">Пн–Пт, 09:00–18:00 (МСК)</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-surface-100 text-surface-600 rounded-2xl flex items-center justify-center">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-surface-900">Офис</h3>
                    <p className="text-surface-600">Россия, г. Москва</p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Форма обратной связи */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold mb-3 text-surface-900 font-display">Напишите нам</h2>
            <p className="text-surface-600">Заполните форму, и мы ответим в ближайшее время</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card>
              {isSubmitted ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-success-50 text-success-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send size={28} />
                  </div>
                  <h3 className="text-xl font-semibold text-surface-900 mb-2">Сообщение отправлено</h3>
                  <p className="text-surface-600">Мы свяжемся с вами в ближайшее время</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-5">
                    <Input
                      label="Ваше имя"
                      placeholder="Иван Иванов"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email"
                      type="email"
                      placeholder="ivan@example.ru"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-surface-700 mb-1.5">Тема обращения</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    >
                      <option value="general">Общий вопрос</option>
                      <option value="support">Техническая проблема</option>
                      <option value="business">Сотрудничество</option>
                      <option value="advertising">Реклама на платформе</option>
                      <option value="complaint">Жалоба / нарушение</option>
                      <option value="data">Запрос на удаление данных (152-ФЗ)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-surface-700 mb-1.5">Сообщение</label>
                    <textarea
                      className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-white text-surface-900 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all resize-none"
                      rows={5}
                      placeholder="Опишите ваш вопрос..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    <Send size={18} className="mr-2" />
                    Отправить
                  </Button>
                </form>
              )}
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Соцсети */}
      <section className="py-16 px-4 bg-surface-50">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold mb-3 text-surface-900 font-display">Мы в социальных сетях</h2>
          </motion.div>

          <div className="grid grid-cols-3 gap-4">
            {socials.map((social, index) => (
              <motion.a
                key={social.name}
                href={social.url}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.03 }}
                className="block"
              >
                <Card className="text-center hover:border-accent-200 transition-colors">
                  <h3 className="font-semibold text-surface-900 mb-1">{social.name}</h3>
                  <p className="text-accent-600 text-sm">{social.handle}</p>
                </Card>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold mb-3 text-surface-900 font-display">Частые вопросы</h2>
          </motion.div>

          <div className="space-y-4">
            {faq.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <h3 className="font-semibold text-surface-900 mb-2">{item.question}</h3>
                  <p className="text-surface-600 text-sm leading-relaxed">{item.answer}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-surface-500 mt-6">
            Не нашли ответ? Напишите нам на <span className="text-accent-600 font-medium">support@delaem.ru</span>
          </p>
        </div>
      </section>
    </div>
  )
}
