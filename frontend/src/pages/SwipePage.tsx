import { useState } from 'react'
import { motion, AnimatePresence, PanInfo } from 'framer-motion'
import { X, Heart, MapPin, Briefcase, DollarSign, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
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

  const currentItem = items[currentIndex]

  const handleSwipe = (swipeDirection: 'left' | 'right') => {
    setDirection(swipeDirection)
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
    enter: { opacity: 0, scale: 0.9 },
    center: { opacity: 1, scale: 1 },
    exitLeft: { opacity: 0, x: -300, rotate: -20 },
    exitRight: { opacity: 0, x: 300, rotate: 20 },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {isWorker ? 'Найти вакансию' : 'Найти кандидата'}
          </h1>
          <p className="text-gray-500 mt-1">
            Свайпайте вправо, если нравится
          </p>
        </div>

        {/* Card Stack */}
        <div className="relative h-[500px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentItem.id}
              variants={variants}
              initial="enter"
              animate="center"
              exit={direction === 'left' ? 'exitLeft' : 'exitRight'}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.8}
              onDragEnd={handleDragEnd}
              className="absolute w-full cursor-grab active:cursor-grabbing"
            >
              <Card className="p-0 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">{currentItem.title}</h2>
                      <p className="text-white/80 mt-1">
                        {currentItem.type === 'vacancy' ? currentItem.company : currentItem.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-white/20 text-white border-0">
                        {currentIndex + 1} / {items.length}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin size={18} className="text-gray-400" />
                      <span>{currentItem.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign size={18} className="text-gray-400" />
                      <span>{currentItem.salary}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock size={18} className="text-gray-400" />
                      <span>{currentItem.experience}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Briefcase size={18} className="text-gray-400" />
                      <span>{currentItem.type === 'vacancy' ? 'Вакансия' : 'Резюме'}</span>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-3">Навыки</h3>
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
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Описание</h3>
                    <p className="text-gray-600">{currentItem.description}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Swipe Hints */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: direction === 'left' ? 1 : 0 }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-danger-500/20 rounded-full flex items-center justify-center"
          >
            <X className="text-danger-500" size={40} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: direction === 'right' ? 1 : 0 }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-success-500/20 rounded-full flex items-center justify-center"
          >
            <Heart className="text-success-500" size={40} />
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-6 mt-8">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-danger-500 hover:bg-danger-50 transition-colors"
          >
            <X size={32} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentIndex(currentIndex > 0 ? currentIndex - 1 : items.length - 1)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-400 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft size={24} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentIndex(currentIndex < items.length - 1 ? currentIndex + 1 : 0)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-400 hover:bg-gray-50 transition-colors"
          >
            <ChevronRight size={24} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 bg-gradient-to-r from-success-500 to-success-600 rounded-full shadow-lg flex items-center justify-center text-white hover:shadow-xl transition-shadow"
          >
            <Heart size={32} />
          </motion.button>
        </div>

        {/* Instructions */}
        <div className="text-center mt-8 text-sm text-gray-400">
          <p>Перетащите карточку или используйте кнопки</p>
        </div>
      </div>
    </div>
  )
}
