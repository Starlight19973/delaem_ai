import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Search, MessageCircle, User, LogIn, Menu, X, Flame, ChevronDown, Info, Phone, Shield, FileText } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import Button from '../ui/Button'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isInfoOpen, setIsInfoOpen] = useState(false)
  const infoRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (infoRef.current && !infoRef.current.contains(event.target as Node)) {
        setIsInfoOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setIsInfoOpen(false)
    setIsOpen(false)
  }, [location.pathname])

  const isEmployer = user?.role === 'employer'

  const navLinks = isAuthenticated
    ? [
        { to: isEmployer ? '/employer' : '/dashboard', label: 'Главная', icon: Home },
        { to: '/swipe', label: 'Поиск', icon: Search },
        { to: '/messages', label: 'Сообщения', icon: MessageCircle },
        { to: '/profile', label: 'Профиль', icon: User },
      ]
    : []

  const infoLinks = [
    { to: '/about', label: 'О нас', icon: Info },
    { to: '/contacts', label: 'Контакты', icon: Phone },
    { to: '/privacy', label: 'Политика конфиденциальности', icon: Shield },
    { to: '/terms', label: 'Пользовательское соглашение', icon: FileText },
  ]

  const isInfoPage = infoLinks.some((link) => location.pathname === link.to)

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="relative w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center shadow-button"
            >
              <Flame className="text-white" size={22} />
            </motion.div>
            <span className="text-xl font-bold">
              <span className="gradient-text">Delaem</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = location.pathname === link.to
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="relative px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200"
                >
                  <motion.div
                    className={`flex items-center gap-2 ${
                      isActive
                        ? 'text-accent-600'
                        : 'text-surface-600 hover:text-surface-900'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon size={18} />
                    <span className="font-medium">{link.label}</span>
                  </motion.div>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 bg-accent-50 border border-accent-200 rounded-xl -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Info Dropdown + Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {/* Info Dropdown */}
            <div className="relative" ref={infoRef}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsInfoOpen(!isInfoOpen)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-200 ${
                  isInfoPage
                    ? 'text-accent-600 bg-accent-50 border border-accent-200'
                    : 'text-surface-600 hover:text-surface-900 hover:bg-surface-50'
                }`}
              >
                <Info size={16} />
                <span className="text-sm font-medium">Информация</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${isInfoOpen ? 'rotate-180' : ''}`}
                />
              </motion.button>

              <AnimatePresence>
                {isInfoOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-surface-200 shadow-lg overflow-hidden z-50"
                  >
                    <div className="p-2">
                      {infoLinks.map((link) => {
                        const Icon = link.icon
                        const isActive = location.pathname === link.to
                        return (
                          <Link
                            key={link.to}
                            to={link.to}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                              isActive
                                ? 'bg-accent-50 text-accent-600 border border-accent-200'
                                : 'text-surface-700 hover:bg-surface-50 hover:text-surface-900'
                            }`}
                          >
                            <Icon size={18} />
                            <span className="font-medium text-sm">{link.label}</span>
                          </Link>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white text-sm font-semibold">
                    {user?.first_name?.charAt(0)}
                  </div>
                  <span className="text-sm text-surface-700 font-medium">
                    {user?.first_name} {user?.last_name}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  Выйти
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    <LogIn size={18} className="mr-2" />
                    Войти
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Регистрация</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-surface-100 text-surface-600"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-surface-200"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon
                const isActive = location.pathname === link.to
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-accent-50 text-accent-600 border border-accent-200'
                        : 'text-surface-600 hover:bg-surface-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                )
              })}

              {/* Info Links (mobile) */}
              <div className="pt-3 border-t border-surface-200">
                <p className="px-4 py-2 text-xs font-semibold text-surface-400 uppercase tracking-wider">Информация</p>
                {infoLinks.map((link) => {
                  const Icon = link.icon
                  const isActive = location.pathname === link.to
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                        isActive
                          ? 'bg-accent-50 text-accent-600 border border-accent-200'
                          : 'text-surface-600 hover:bg-surface-100'
                      }`}
                    >
                      <Icon size={18} />
                      <span className="font-medium text-sm">{link.label}</span>
                    </Link>
                  )
                })}
              </div>

              {!isAuthenticated && (
                <div className="pt-4 space-y-2 border-t border-surface-200">
                  <Link to="/login" onClick={() => setIsOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Войти
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)}>
                    <Button className="w-full">Регистрация</Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
