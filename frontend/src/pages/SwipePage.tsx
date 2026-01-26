import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, PanInfo } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  X, Heart, MapPin, Briefcase, DollarSign, Clock,
  Sparkles, Loader2, RefreshCw, FileText, MessageCircle,
} from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { useAuthStore } from '../store/authStore'
import { swipeApi, EMPLOYMENT_TYPE_LABELS } from '../services/api'
import type { SwipeFeedItem, SwipeVacancyItem } from '../types'

// ── Утилиты ──────────────────────────────────────────────────────────

function isVacancy(item: SwipeFeedItem): item is SwipeVacancyItem {
  return item.type === 'vacancy'
}

function formatSalary(min?: number, max?: number): string | null {
  if (!min && !max) return null
  if (min && max) return `${min.toLocaleString('ru-RU')} – ${max.toLocaleString('ru-RU')} ₽`
  if (min) return `от ${min.toLocaleString('ru-RU')} ₽`
  return `до ${max!.toLocaleString('ru-RU')} ₽`
}

// ── Компонент ────────────────────────────────────────────────────────

export default function SwipePage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const [items, setItems] = useState<SwipeFeedItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [noResume, setNoResume] = useState(false)
  const [showMatch, setShowMatch] = useState(false)
  const [swiping, setSwiping] = useState(false)
  const [direction, setDirection] = useState<'left' | 'right' | null>(null)
  const [exitX, setExitX] = useState(0)

  // ── Загрузка ленты ─────────────────────────────────────────────────

  const loadFeed = useCallback(async () => {
    setLoading(true)
    setError(null)
    setNoResume(false)
    try {
      const response = await swipeApi.getFeed({ limit: 20 })
      setItems(response.data)
      setCurrentIndex(0)
    } catch (err: any) {
      if (err.message?.includes('резюме')) {
        setNoResume(true)
      } else {
        setError(err.message || 'Не удалось загрузить ленту')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFeed()
  }, [loadFeed])

  // ── Свайп-логика ──────────────────────────────────────────────────

  const currentItem = currentIndex < items.length ? items[currentIndex] : null
  const isEmpty = !loading && !error && !noResume && !currentItem

  const advanceCard = useCallback(() => {
    setCurrentIndex((prev) => prev + 1)
    setDirection(null)
  }, [])

  const handleLike = useCallback(async () => {
    if (swiping || !currentItem) return
    setSwiping(true)
    setDirection('right')
    setExitX(300)

    try {
      const response = await swipeApi.like(currentItem.id)
      setTimeout(() => {
        advanceCard()
        if (response.data.is_mutual) {
          setShowMatch(true)
        }
        setSwiping(false)
      }, 300)
    } catch {
      setTimeout(() => {
        advanceCard()
        setSwiping(false)
      }, 300)
    }
  }, [swiping, currentItem, advanceCard])

  const handleSkip = useCallback(async () => {
    if (swiping || !currentItem) return
    setSwiping(true)
    setDirection('left')
    setExitX(-300)

    swipeApi.skip(currentItem.id).catch(() => {})
    setTimeout(() => {
      advanceCard()
      setSwiping(false)
    }, 300)
  }, [swiping, currentItem, advanceCard])

  const handleDragEnd = useCallback(
    (_: never, info: PanInfo) => {
      if (Math.abs(info.offset.x) < 100) return
      if (info.offset.x > 100) handleLike()
      else handleSkip()
    },
    [handleLike, handleSkip],
  )

  // ── Анимации ──────────────────────────────────────────────────────

  const cardVariants = {
    enter: { opacity: 0, scale: 0.9, y: 20 },
    center: { opacity: 1, scale: 1, y: 0 },
    exit: (custom: number) => ({
      opacity: 0,
      x: custom,
      rotate: custom > 0 ? 15 : -15,
    }),
  }

  // ── Состояния: загрузка / ошибка / нет резюме / пусто ─────────────

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Loader2 size={40} className="animate-spin text-accent-500 mx-auto mb-4" />
          <p className="text-surface-600 font-medium">Загружаем ленту...</p>
        </motion.div>
      </div>
    )
  }

  if (noResume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-accent-50 border border-accent-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText size={36} className="text-accent-500" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-3">Сначала создайте резюме</h2>
          <p className="text-surface-600 mb-8">
            Чтобы просматривать вакансии и откликаться на них, заполните своё резюме в профиле.
          </p>
          <Link to="/profile">
            <Button>Перейти в профиль</Button>
          </Link>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-danger-50 border border-danger-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <X size={36} className="text-danger-500" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-3">Что-то пошло не так</h2>
          <p className="text-surface-600 mb-8">{error}</p>
          <Button onClick={loadFeed}>
            <RefreshCw size={18} className="mr-2" />
            Попробовать снова
          </Button>
        </motion.div>
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-surface-100 border border-surface-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles size={36} className="text-surface-400" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-3">
            {isWorker ? 'Вакансии закончились' : 'Резюме закончились'}
          </h2>
          <p className="text-surface-600 mb-8">
            Вы просмотрели все доступные {isWorker ? 'вакансии' : 'резюме'}.
            Загляните позже — мы подберём новые варианты.
          </p>
          <Button variant="secondary" onClick={loadFeed}>
            <RefreshCw size={18} className="mr-2" />
            Обновить ленту
          </Button>
        </motion.div>
      </div>
    )
  }

  // ── Рендер карточки ───────────────────────────────────────────────

  const item = currentItem!

  const salary = isVacancy(item)
    ? formatSalary(item.salary_min, item.salary_max)
    : formatSalary(item.desired_salary_min, item.desired_salary_max)

  const skills = isVacancy(item) ? item.requirements : item.skills

  const experienceLabel = isVacancy(item)
    ? `${item.experience_required}+ лет`
    : `${item.experience_years} лет опыта`

  const employmentLabel = item.employment_type
    ? EMPLOYMENT_TYPE_LABELS[item.employment_type] || item.employment_type
    : null

  return (
    <div className="min-h-screen py-8 px-4 bg-surface-50">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-surface-200 text-accent-600 text-sm font-medium mb-4 shadow-soft">
            <Sparkles size={16} />
            AI-подбор активен
          </div>
          <h1 className="text-2xl font-bold text-surface-900">
            {isWorker ? 'Найти вакансию' : 'Найти кандидата'}
          </h1>
          <p className="text-surface-500 mt-1">
            Свайпайте вправо, если нравится
          </p>
        </motion.div>

        {/* Card Stack */}
        <div className="relative h-[520px] flex items-center justify-center">
          {/* Background cards */}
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
              <div className="rounded-2xl bg-white border border-surface-200 h-[480px] shadow-soft" />
            </div>
          ))}

          <AnimatePresence mode="wait" custom={exitX}>
            {currentItem && (
              <motion.div
                key={currentItem.id}
                custom={exitX}
                variants={cardVariants}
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
                <Card padding="none" className="overflow-hidden shadow-card" hover={false}>
                  {/* Card Header */}
                  <div className="relative bg-accent-500 p-6">
                    <div className="relative flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h2 className="text-2xl font-bold text-white truncate">
                          {currentItem.title}
                        </h2>
                        <p className="text-white/80 mt-1 flex items-center gap-2">
                          {isVacancy(currentItem) ? (
                            <>
                              <Briefcase size={16} />
                              {currentItem.company_name || 'Компания'}
                            </>
                          ) : (
                            currentItem.user_name
                          )}
                        </p>
                      </div>
                      <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm shrink-0">
                        {currentIndex + 1} / {items.length}
                      </Badge>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 bg-white">
                    {/* Info Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      {currentItem.city && (
                        <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl border border-surface-200">
                          <MapPin size={18} className="text-accent-500 shrink-0" />
                          <span className="text-surface-700 text-sm truncate">{currentItem.city}</span>
                        </div>
                      )}
                      {salary && (
                        <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl border border-surface-200">
                          <DollarSign size={18} className="text-accent-500 shrink-0" />
                          <span className="text-surface-700 text-sm truncate">{salary}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl border border-surface-200">
                        <Clock size={18} className="text-accent-500 shrink-0" />
                        <span className="text-surface-700 text-sm truncate">{experienceLabel}</span>
                      </div>
                      {employmentLabel && (
                        <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-xl border border-surface-200">
                          <Briefcase size={18} className="text-accent-500 shrink-0" />
                          <span className="text-surface-700 text-sm truncate">{employmentLabel}</span>
                        </div>
                      )}
                    </div>

                    {/* Skills / Requirements */}
                    {skills.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-surface-500 mb-3 uppercase tracking-wider">
                          {isVacancy(currentItem) ? 'Требования' : 'Навыки'}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {skills.map((skill) => (
                            <Badge key={skill} variant="primary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Description */}
                    <div>
                      <h3 className="text-sm font-semibold text-surface-500 mb-2 uppercase tracking-wider">
                        Описание
                      </h3>
                      <p className="text-surface-700 leading-relaxed line-clamp-4">
                        {isVacancy(currentItem) ? currentItem.description : currentItem.summary || 'Нет описания'}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Swipe Hints */}
          <AnimatePresence>
            {direction === 'left' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-danger-50 border border-danger-200 rounded-full flex items-center justify-center z-10"
              >
                <X className="text-danger-500" size={40} />
              </motion.div>
            )}
            {direction === 'right' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-20 h-20 bg-success-50 border border-success-200 rounded-full flex items-center justify-center z-10"
              >
                <Heart className="text-success-500" size={40} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-6 mt-8"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSkip}
            disabled={swiping}
            className="w-16 h-16 bg-white rounded-full shadow-card flex items-center justify-center text-danger-500 hover:bg-danger-50 border border-surface-200 transition-all duration-200 disabled:opacity-50"
          >
            <X size={28} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            disabled={swiping}
            className="w-16 h-16 bg-accent-500 rounded-full shadow-button flex items-center justify-center text-white hover:bg-accent-600 hover:shadow-button-hover transition-all duration-200 disabled:opacity-50"
          >
            <Heart size={28} />
          </motion.button>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-6 text-sm text-surface-500"
        >
          Перетащите карточку или используйте кнопки
        </motion.div>
      </div>

      {/* Match Modal */}
      <AnimatePresence>
        {showMatch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
            onClick={() => setShowMatch(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-success-50 border border-success-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart size={36} className="text-success-500 fill-success-500" />
              </div>
              <h2 className="text-2xl font-bold text-surface-900 mb-2">
                Взаимный интерес!
              </h2>
              <p className="text-surface-600 mb-8">
                Вы оба проявили интерес друг к другу. Начните общение прямо сейчас!
              </p>
              <div className="flex flex-col gap-3">
                <Link to="/messages" onClick={() => setShowMatch(false)}>
                  <Button className="w-full">
                    <MessageCircle size={18} className="mr-2" />
                    Перейти в чат
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  onClick={() => setShowMatch(false)}
                  className="w-full"
                >
                  Продолжить просмотр
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
