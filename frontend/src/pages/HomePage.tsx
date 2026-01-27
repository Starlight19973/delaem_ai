import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Brain, ScanSearch, ShieldCheck, Lightbulb,
  FileText, Users, MessageCircle, Sparkles, Zap, Upload,
  BarChart3, ChevronRight, Bot, Layers, Eye, TrendingUp,
  UserCheck, Briefcase, Clock, Target
} from 'lucide-react'
import { useRef } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0])
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100])

  const aiFeatures = [
    {
      icon: ScanSearch,
      title: 'Семантический матчинг',
      description: 'AI понимает смысл, а не ключевые слова. "Frontend-разработчик с React" и "React Developer" — для нас одно и то же.',
      accent: 'from-accent-500 to-amber-500',
      iconBg: 'bg-accent-50 text-accent-600 border-accent-200',
    },
    {
      icon: Upload,
      title: 'Загрузи резюме — AI сделает остальное',
      description: 'Загрузите PDF, DOCX или просто текст. AI извлечёт навыки, опыт, образование и создаст структурированный профиль.',
      accent: 'from-blue-500 to-cyan-500',
      iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      icon: ShieldCheck,
      title: 'Честный отбор без предвзятости',
      description: 'AI анонимизирует данные перед оценкой. Ни пол, ни возраст, ни название вуза не влияют на результат — только навыки.',
      accent: 'from-emerald-500 to-teal-500',
      iconBg: 'bg-success-50 text-success-600 border-success-200',
    },
    {
      icon: Lightbulb,
      title: 'Объяснимые решения',
      description: 'Каждый матч сопровождается объяснением: что совпало, чего не хватает, как повысить шансы.',
      accent: 'from-amber-500 to-orange-500',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
    },
  ]

  const comparisonData = [
    { metric: 'Оценка одного резюме', old: '5–7 минут', ai: '3 секунды' },
    { metric: 'Точность подбора', old: '40–60%', ai: '85–95%' },
    { metric: 'Охват кандидатов', old: '20–30%', ai: '100%' },
    { metric: 'Объяснение отказа', old: 'Нет', ai: 'Всегда' },
    { metric: 'Предвзятость', old: 'Неконтролируемая', ai: 'Устранена' },
  ]

  const steps = [
    {
      num: '01',
      icon: FileText,
      title: 'Создайте профиль',
      description: 'Загрузите резюме в любом формате или заполните вакансию. AI проанализирует и структурирует данные за секунды.',
      color: 'bg-accent-500',
    },
    {
      num: '02',
      icon: Brain,
      title: 'AI найдёт лучших',
      description: 'Matching Engine рассчитывает совместимость по навыкам, опыту, зарплате и ещё десяткам факторов. Вы видите только релевантных.',
      color: 'bg-blue-500',
    },
    {
      num: '03',
      icon: Zap,
      title: 'Свайпайте',
      description: 'Просматривайте подобранные AI варианты в привычном формате свайпов. Быстро, удобно, с процентом совместимости.',
      color: 'bg-amber-500',
    },
    {
      num: '04',
      icon: MessageCircle,
      title: 'Общайтесь',
      description: 'При взаимном интересе открывается чат. AI подскажет первое сообщение и вопросы для обсуждения.',
      color: 'bg-emerald-500',
    },
  ]

  return (
    <div className="relative overflow-hidden">
      {/* ===== HERO SECTION ===== */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center pt-10 pb-20 px-4 bg-white overflow-hidden">
        {/* Animated gradient mesh background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[700px] h-[700px] bg-gradient-to-bl from-accent-100 via-accent-50 to-transparent rounded-full blur-3xl opacity-70 animate-pulse-slow" />
          <div className="absolute -bottom-60 -left-40 w-[600px] h-[600px] bg-gradient-to-tr from-amber-100 via-amber-50 to-transparent rounded-full blur-3xl opacity-50 animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-gradient-to-b from-blue-50 to-transparent rounded-full blur-3xl opacity-40 animate-pulse-slow" style={{ animationDelay: '3s' }} />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(circle, #f97316 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="max-w-7xl mx-auto relative w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left — Text */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-surface-200 text-sm font-medium mb-8 shadow-soft"
              >
                <Brain size={16} className="text-accent-500" />
                <span className="text-surface-700">Powered by AI</span>
                <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
              </motion.div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.05] text-surface-900 font-display">
                Поиск работы,
                <br />
                <span className="gradient-text">управляемый AI</span>
              </h1>

              <p className="text-lg md:text-xl text-surface-600 mb-10 max-w-xl leading-relaxed">
                AI анализирует навыки, опыт и требования, чтобы соединить идеальных кандидатов и работодателей.
                Не ключевые слова — а <span className="text-surface-900 font-semibold">понимание смысла</span>.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/register">
                  <Button size="lg">
                    Начать бесплатно
                    <ArrowRight size={20} className="ml-2" />
                  </Button>
                </Link>
                <Link to="/about">
                  <Button variant="secondary" size="lg">
                    Как это работает
                  </Button>
                </Link>
              </div>

              {/* Mini trust signals */}
              <div className="flex items-center gap-6 mt-10 text-sm text-surface-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-success-500" />
                  <span>Соответствие 152-ФЗ</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-amber-500" />
                  <span>Анализ за 3 секунды</span>
                </div>
              </div>
            </motion.div>

            {/* Right — Visual AI Card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative hidden lg:block"
            >
              {/* Main card — AI matching visualization */}
              <div className="relative">
                <div className="bg-white rounded-3xl border border-surface-200 shadow-elevated p-8">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-accent-50 rounded-xl flex items-center justify-center border border-accent-200">
                      <Brain size={20} className="text-accent-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-surface-900">AI Matching Engine</p>
                      <p className="text-xs text-surface-500">Анализ совместимости</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5 px-3 py-1 bg-success-50 rounded-full border border-success-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse" />
                      <span className="text-xs font-medium text-success-600">Активен</span>
                    </div>
                  </div>

                  {/* Matching visualization */}
                  <div className="space-y-4">
                    {/* Candidate */}
                    <div className="flex items-center gap-4 p-4 bg-surface-50 rounded-2xl border border-surface-200">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <UserCheck size={22} className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-surface-900 text-sm">Python Developer</p>
                        <p className="text-xs text-surface-500">FastAPI, PostgreSQL, Docker</p>
                      </div>
                    </div>

                    {/* AI Analysis arrow */}
                    <div className="flex items-center justify-center gap-3 py-1">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent-300 to-transparent" />
                      <div className="w-8 h-8 bg-accent-50 rounded-lg flex items-center justify-center border border-accent-200">
                        <Sparkles size={14} className="text-accent-600" />
                      </div>
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent-300 to-transparent" />
                    </div>

                    {/* Vacancy */}
                    <div className="flex items-center gap-4 p-4 bg-surface-50 rounded-2xl border border-surface-200">
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <Briefcase size={22} className="text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-surface-900 text-sm">Senior Backend Dev</p>
                        <p className="text-xs text-surface-500">Python, FastAPI, PostgreSQL</p>
                      </div>
                    </div>
                  </div>

                  {/* Result */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-accent-50 to-amber-50 rounded-2xl border border-accent-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-surface-700">Совместимость</span>
                      <span className="text-2xl font-bold gradient-text">92%</span>
                    </div>
                    <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '92%' }}
                        transition={{ duration: 1.5, delay: 1, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-accent-500 to-amber-500 rounded-full"
                      />
                    </div>
                    <p className="text-xs text-surface-600 mt-2">
                      Навыки совпадают на 95% — FastAPI, PostgreSQL, Docker
                    </p>
                  </div>
                </div>

                {/* Floating cards */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-4 -right-4 bg-white rounded-2xl border border-surface-200 shadow-card px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-accent-500" />
                    <span className="text-sm font-medium text-surface-700">3 сек</span>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute -bottom-3 -left-4 bg-white rounded-2xl border border-surface-200 shadow-card px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-success-500" />
                    <span className="text-sm font-medium text-surface-700">Без предвзятости</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ===== AI vs Traditional ===== */}
      <section className="py-24 px-4 bg-surface-50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-surface-200 text-sm font-medium mb-6 shadow-soft">
              <BarChart3 size={16} className="text-accent-500" />
              <span className="text-surface-700">Почему AI меняет всё</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Традиционный подбор <span className="gradient-text">устарел</span>
            </h2>
            <p className="text-surface-600 text-lg max-w-2xl mx-auto">
              Ключевые слова не отражают реальный опыт. AI понимает контекст, навыки и потенциал.
            </p>
          </motion.div>

          {/* Comparison table */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl border border-surface-200 shadow-card overflow-hidden"
          >
            {/* Header */}
            <div className="grid grid-cols-3 px-6 md:px-8 py-5 bg-surface-50 border-b border-surface-200">
              <div className="text-sm font-semibold text-surface-500 uppercase tracking-wider">Метрика</div>
              <div className="text-sm font-semibold text-surface-400 text-center">Традиционно</div>
              <div className="text-sm font-semibold text-accent-600 text-center">Delaem AI</div>
            </div>

            {/* Rows */}
            {comparisonData.map((row, i) => (
              <motion.div
                key={row.metric}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`grid grid-cols-3 px-6 md:px-8 py-5 items-center ${
                  i < comparisonData.length - 1 ? 'border-b border-surface-100' : ''
                }`}
              >
                <div className="text-surface-800 font-medium text-sm md:text-base">{row.metric}</div>
                <div className="text-center text-surface-400 text-sm md:text-base">{row.old}</div>
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-50 text-accent-700 rounded-full text-sm md:text-base font-semibold border border-accent-200">
                    {row.ai}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== AI FEATURES ===== */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-surface-200 text-sm font-medium mb-6 shadow-soft">
              <Bot size={16} className="text-accent-500" />
              <span className="text-surface-700">Технологии</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              AI, который <span className="gradient-text">понимает</span> рекрутинг
            </h2>
            <p className="text-surface-600 text-lg max-w-2xl mx-auto">
              Четыре ключевые технологии, которые делают поиск работы быстрее, точнее и справедливее
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {aiFeatures.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="h-full group" padding="lg">
                    <div className="flex items-start gap-5">
                      <div className={`w-14 h-14 ${feature.iconBg} rounded-2xl flex items-center justify-center flex-shrink-0 border`}>
                        <Icon size={26} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold mb-2 text-surface-900">{feature.title}</h3>
                        <p className="text-surface-600 leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-24 px-4 bg-surface-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-surface-200 text-sm font-medium mb-6 shadow-soft">
              <Layers size={16} className="text-accent-500" />
              <span className="text-surface-700">Процесс</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Как это <span className="gradient-text">работает</span>
            </h2>
            <p className="text-surface-600 text-lg">
              От загрузки резюме до первого сообщения — AI ведёт вас на каждом шаге
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12 }}
                  className="relative"
                >
                  <Card className="h-full relative overflow-hidden">
                    {/* Step number watermark */}
                    <div className="absolute -top-4 -right-2 text-[80px] font-bold text-surface-100 select-none pointer-events-none font-display leading-none">
                      {step.num}
                    </div>

                    <div className="relative">
                      <div className={`w-12 h-12 ${step.color} rounded-xl flex items-center justify-center mb-5 shadow-sm`}>
                        <Icon size={22} className="text-white" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2 text-surface-900">{step.title}</h3>
                      <p className="text-surface-600 text-sm leading-relaxed">{step.description}</p>
                    </div>
                  </Card>

                  {/* Arrow between steps */}
                  {index < 3 && (
                    <div className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10">
                      <ChevronRight size={20} className="text-surface-300" />
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== FOR WORKERS & EMPLOYERS ===== */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Для <span className="gradient-text">каждого</span> участника
            </h2>
            <p className="text-surface-600 text-lg max-w-2xl mx-auto">
              AI работает на обе стороны — упрощает поиск и для соискателей, и для работодателей
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* For Workers */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl border border-blue-200 p-8 md:p-10 h-full">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center border border-blue-200">
                    <Users size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-surface-900">Для соискателей</h3>
                    <p className="text-sm text-surface-500">Найдите работу быстрее</p>
                  </div>
                </div>

                <ul className="space-y-5">
                  {[
                    { icon: Upload, text: 'Загрузите резюме в любом формате — AI структурирует' },
                    { icon: Target, text: 'AI покажет только релевантные вакансии' },
                    { icon: TrendingUp, text: 'Узнайте, какие навыки изучить для роста зарплаты' },
                    { icon: Eye, text: 'Поймите, почему вас не берут — AI объяснит' },
                    { icon: Sparkles, text: 'Получите рекомендации по улучшению резюме' },
                  ].map((item, i) => {
                    const ItemIcon = item.icon
                    return (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + i * 0.06 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ItemIcon size={16} className="text-blue-600" />
                        </div>
                        <span className="text-surface-700 leading-relaxed">{item.text}</span>
                      </motion.li>
                    )
                  })}
                </ul>

                <Link to="/register" className="block mt-8">
                  <Button size="lg" className="w-full bg-blue-500 hover:bg-blue-600 shadow-none">
                    Найти работу
                    <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* For Employers */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-gradient-to-br from-accent-50 to-white rounded-3xl border border-accent-200 p-8 md:p-10 h-full">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-accent-100 rounded-2xl flex items-center justify-center border border-accent-200">
                    <Briefcase size={24} className="text-accent-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-surface-900">Для работодателей</h3>
                    <p className="text-sm text-surface-500">Найдите идеального кандидата</p>
                  </div>
                </div>

                <ul className="space-y-5">
                  {[
                    { icon: ScanSearch, text: 'AI отфильтрует сотни резюме за секунды' },
                    { icon: BarChart3, text: 'Узнайте рыночную зарплату для вашей вакансии' },
                    { icon: ShieldCheck, text: 'Объективная оценка без предвзятости' },
                    { icon: Lightbulb, text: 'AI подскажет, как улучшить описание вакансии' },
                    { icon: Zap, text: 'Получайте только подходящих кандидатов' },
                  ].map((item, i) => {
                    const ItemIcon = item.icon
                    return (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + i * 0.06 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-8 h-8 bg-accent-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ItemIcon size={16} className="text-accent-600" />
                        </div>
                        <span className="text-surface-700 leading-relaxed">{item.text}</span>
                      </motion.li>
                    )
                  })}
                </ul>

                <Link to="/register" className="block mt-8">
                  <Button size="lg" className="w-full">
                    Разместить вакансию
                    <ArrowRight size={18} className="ml-2" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== AI PIPELINE VISUAL ===== */}
      <section className="py-24 px-4 bg-surface-50 overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-surface-900 font-display">
              Что происходит <span className="gradient-text">под капотом</span>
            </h2>
            <p className="text-surface-600 text-lg max-w-2xl mx-auto">
              Когда вы загружаете резюме или создаёте вакансию, AI запускает многоступенчатый пайплайн
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: FileText,
                title: 'Парсинг',
                subtitle: 'Document AI',
                items: ['Извлечение текста из PDF/DOCX', 'NER: имена, навыки, даты', 'Определение секций', 'Классификация уровня'],
                color: 'bg-blue-500',
                borderColor: 'border-blue-200',
                bgColor: 'bg-blue-50',
                textColor: 'text-blue-600',
              },
              {
                icon: Brain,
                title: 'Анализ',
                subtitle: 'Matching Engine',
                items: ['Семантические эмбеддинги', 'Сравнение навыков и опыта', 'Учёт зарплаты и локации', 'Расчёт совместимости'],
                color: 'bg-accent-500',
                borderColor: 'border-accent-200',
                bgColor: 'bg-accent-50',
                textColor: 'text-accent-600',
              },
              {
                icon: Sparkles,
                title: 'Результат',
                subtitle: 'Recommendations',
                items: ['Персональный рейтинг', 'Объяснение решения', 'Советы по улучшению', 'Подсказки для диалога'],
                color: 'bg-emerald-500',
                borderColor: 'border-emerald-200',
                bgColor: 'bg-emerald-50',
                textColor: 'text-emerald-600',
              },
            ].map((stage, index) => {
              const Icon = stage.icon
              return (
                <motion.div
                  key={stage.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  <div className={`bg-white rounded-2xl border ${stage.borderColor} p-6 h-full`}>
                    <div className="flex items-center gap-3 mb-5">
                      <div className={`w-10 h-10 ${stage.color} rounded-xl flex items-center justify-center`}>
                        <Icon size={20} className="text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-surface-900">{stage.title}</p>
                        <p className="text-xs text-surface-500">{stage.subtitle}</p>
                      </div>
                    </div>
                    <ul className="space-y-3">
                      {stage.items.map((item, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-sm text-surface-600">
                          <div className={`w-1.5 h-1.5 rounded-full ${stage.color} flex-shrink-0`} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Arrow */}
                  {index < 2 && (
                    <div className="hidden md:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10">
                      <ChevronRight size={20} className="text-surface-300" />
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-500 via-accent-600 to-amber-500 p-10 md:p-16 text-center"
          >
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-2xl" />
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                  backgroundSize: '30px 30px',
                }}
              />
            </div>

            <div className="relative">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-8"
              >
                <Sparkles size={32} className="text-white" />
              </motion.div>

              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 font-display">
                Начните прямо сейчас
              </h2>
              <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">
                Присоединяйтесь к платформе, где AI работает на вас. Бесплатно. Без ограничений.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-10 py-4 bg-white text-accent-600 rounded-2xl text-lg font-bold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 mx-auto sm:mx-0"
                  >
                    Создать аккаунт
                    <ArrowRight size={20} />
                  </motion.button>
                </Link>
                <Link to="/about">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-10 py-4 bg-white/15 backdrop-blur-sm text-white rounded-2xl text-lg font-semibold border border-white/20 hover:bg-white/25 transition-all duration-200 flex items-center gap-2 mx-auto sm:mx-0"
                  >
                    Узнать больше
                  </motion.button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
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

            <div className="flex items-center gap-6 text-sm text-surface-500">
              <Link to="/about" className="hover:text-surface-700 transition-colors">О нас</Link>
              <Link to="/contacts" className="hover:text-surface-700 transition-colors">Контакты</Link>
              <Link to="/privacy" className="hover:text-surface-700 transition-colors">Конфиденциальность</Link>
              <Link to="/terms" className="hover:text-surface-700 transition-colors">Соглашение</Link>
            </div>

            <p className="text-surface-500 text-sm">&copy; 2025 Delaem. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
