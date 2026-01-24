import { useState } from 'react'
import { motion, AnimatePresence, PanInfo } from 'framer-motion'
import { X, Heart, MapPin, Briefcase, DollarSign, Clock, ChevronLeft, ChevronRight, Sparkles, Flame } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'

interface SwipeItem {
  id: number
  title: string
  company?: string
  name?: string
  location: string
  salary: string
  experience: string
  skills: string[]
  description: string
  type: 'vacancy' | 'resume'
}

const mockVacancies: SwipeItem[] = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'Яндекс',
    location: 'Москва',
    salary: '300 000 - 450 000 ₽',
    experience: '5+ лет',
    skills: ['React', 'TypeScript', 'Node.js', 'GraphQL'],
    description: 'Ищем опытного frontend-разработчика для работы над высоконагруженными проектами.',
    type: 'vacancy',
  },
  {
    id: 2,
    title: 'Product Manager',
    company: 'VK',
    location: 'Санкт-Петербург',
    salary: '250 000 - 400 000 ₽',
    experience: '3+ лет',
    skills: ['Agile', 'Scrum', 'Analytics', 'SQL'],
    description: 'Присоединяйтесь к команде, которая создает продукты для миллионов пользователей.',
    type: 'vacancy',
  },
  {
    id: 3,
    title: 'Backend Developer',
    company: 'Тинькофф',
    location: 'Удаленно',
    salary: '280 000 - 380 000 ₽',
    experience: '4+ лет',
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    description: 'Разрабатывайте финансовые сервисы нового поколения.',
    type: 'vacancy',
  },
]

const mockResumes: SwipeItem[] = [
  {
    id: 1,
    title: 'Frontend Developer',
    name: 'Александр Иванов',
    location: 'Москва',
    salary: '250 000 - 350 000 ₽',
    experience: '6 лет',
    skills: ['React', 'Vue', 'TypeScript', 'Next.js'],
    description: 'Опытный frontend-разработчик с фокусом на создание качественного UI/UX.',
    type: 'resume',
  },
  {
    id: 2,
    title: 'Data Scientist',
    name: 'Мария Петрова',
    location: 'Санкт-Петербург',
    salary: '200 000 - 300 000 ₽',
    experience: '4 года',
    skills: ['Python', 'ML', 'TensorFlow', 'PyTorch'],
    description: 'Специалист по машинному обучению с опытом в NLP и компьютерном зрении.',
    type: 'resume',
  },
]

export default function SwipePage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const items = isWorker ? mockVacancies : mockResumes
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<'left' | 'right' | null>(null)
  const [exitX, setExitX] = useState(0)

  const currentItem = items[currentIndex]

  const handleSwipe = (swipeDirection: 'left' | 'right') => {
    setDirection(swipeDirection)
    setExitX(swipeDirection === 'left' ? -300 : 300)
    setTimeout(() => {
      if (currentIndex < items.length - 1) {
        setCurrentIndex(currentIndex + 1)
      } else {
        setCurrentIndex(0)
      }
      setDirection(null)
    }, 300)
  }

  const handleDragEnd = (_: never, info: PanInfo) => {
    if (info.offset.x > 100) {
      handleSwipe('right')
    } else if (info.offset.x < -100) {
      handleSwipe('left')
    }
  }

  const variants = {
    enter: { opacity: 0, scale: 0.9, y: 20 },
    center: { opacity: 1, scale: 1, y: 0 },
    exit: (custom: number) => ({
      opacity: 0,
      x: custom,
      rotate: custom > 0 ? 15 : -15,
    }),
  }

  return (
    <div className="min-h-screen py-8 px-4 relative">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-bg blob-1 opacity-20" />
        <div className="blob-bg blob-2 opacity-20" />
      </div>

      <div className="max-w-lg mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-dark-800/80 backdrop-blur-xl rounded-full border border-accent-500/30 text-accent-400 text-sm font-medium mb-4">
            <Sparkles size={16} className="animate-pulse" />
            AI-подбор активен
          </div>
          <h1 className="text-2xl font-bold text-white">
            {isWorker ? 'Найти вакансию' : 'Найти кандидата'}
          </h1>
          <p className="text-dark-300 mt-1">
            Свайпайте вправо, если нравится
          </p>
        </motion.div>

        {/* Card Stack */}
        <div className="relative h-[520px] flex items-center justify-center">
          {/* Background cards (visual depth) */}
          {items.slice(currentIndex + 1, currentIndex + 3).map((_, idx) => (
            <div
              key={`bg-${idx}`}
              className="absolute w-full"
              style={{
                transform: `scale(${1 - (idx + 1) * 0.05}) translateY(${(idx + 1) * 10}px)`,
                zIndex: -idx - 1,
                opacity: 1 - (idx + 1) * 0.3,
              }}
            >
              <div className="rounded-2xl bg-dark-800/50 border border-dark-600/30 h-[480px]" />
            </div>
          ))}

          <AnimatePresence mode="wait" custom={exitX}>
            <motion.div
              key={currentItem.id + currentIndex}
              custom={exitX}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 30 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.8}
              onDragEnd={handleDragEnd}
              className="absolute w-full cursor-grab active:cursor-grabbing"
            >
              <Card padding="none" className="overflow-hidden border-dark-500/50" hover={false}>
                {/* Header */}
                <div className="relative bg-gradient-to-r from-accent-500 to-amber-500 p-6">
                  {/* Pattern overlay */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
                    }} />
                  </div>

                  <div className="relative flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{currentItem.title}</h2>
                      <p className="text-white/80 mt-1 flex items-center gap-2">
                        {currentItem.type === 'vacancy' ? (
                          <>
                            <Briefcase size={16} />
                            {currentItem.company}
                          </>
                        ) : (
                          currentItem.name
                        )}
                      </p>
                    </div>
                    <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                      {currentIndex + 1} / {items.length}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 bg-dark-800">
                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <MapPin size={18} className="text-accent-400" />
                      <span className="text-dark-100 text-sm">{currentItem.location}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <DollarSign size={18} className="text-accent-400" />
                      <span className="text-dark-100 text-sm">{currentItem.salary}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <Clock size={18} className="text-accent-400" />
                      <span className="text-dark-100 text-sm">{currentItem.experience}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <Briefcase size={18} className="text-accent-400" />
                      <span className="text-dark-100 text-sm">{currentItem.type === 'vacancy' ? 'Вакансия' : 'Резюме'}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-dark-300 mb-3">Навыки</h3>
                    <div className="flex flex-wrap gap-2">
                      {currentItem.skills.map((skill) => (
                        <Badge key={skill} variant="primary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-medium text-dark-300 mb-2">Описание</h3>
                    <p className="text-dark-100 leading-relaxed">{currentItem.description}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Swipe Hints */}
          <AnimatePresence>
            {direction === 'left' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-danger-500/20 border border-danger-500/50 rounded-full flex items-center justify-center backdrop-blur-sm"
              >
                <X className="text-danger-400" size={40} />
              </motion.div>
            )}
            {direction === 'right' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-success-500/20 border border-success-500/50 rounded-full flex items-center justify-center backdrop-blur-sm"
              >
                <Heart className="text-success-400" size={40} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-4 mt-8"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 bg-dark-800 rounded-full shadow-lg flex items-center justify-center text-danger-400 hover:bg-danger-500/20 hover:border-danger-500/50 border border-dark-600 transition-all duration-300"
          >
            <X size={28} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentIndex(currentIndex > 0 ? currentIndex - 1 : items.length - 1)}
            className="w-12 h-12 bg-dark-800 rounded-full shadow-lg flex items-center justify-center text-dark-300 hover:bg-dark-700 border border-dark-600 transition-colors"
          >
            <ChevronLeft size={22} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentIndex(currentIndex < items.length - 1 ? currentIndex + 1 : 0)}
            className="w-12 h-12 bg-dark-800 rounded-full shadow-lg flex items-center justify-center text-dark-300 hover:bg-dark-700 border border-dark-600 transition-colors"
          >
            <ChevronRight size={22} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 bg-gradient-to-r from-accent-500 to-amber-500 rounded-full shadow-glow flex items-center justify-center text-white hover:shadow-glow-lg transition-all duration-300"
          >
            <Heart size={28} />
          </motion.button>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-6 text-sm text-dark-400 flex items-center justify-center gap-2"
        >
          <Flame size={14} className="text-accent-500" />
          Перетащите карточку или используйте кнопки
        </motion.div>
      </div>
    </div>
  )
}
