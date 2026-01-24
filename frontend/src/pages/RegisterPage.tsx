import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, Building2, ArrowRight, ArrowLeft, Flame, Briefcase, Eye, EyeOff } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import { useAuthStore } from '../store/authStore'
import { authApi, usersApi } from '../services/api'

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState<'worker' | 'employer'>('worker')
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    company_name: '',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await authApi.register({
        ...formData,
        role,
        company_name: role === 'employer' ? formData.company_name : undefined,
      })

      const tokenRes = await authApi.login(formData.email, formData.password)
      const tokens = tokenRes.data

      useAuthStore.setState({ tokens })

      const userRes = await usersApi.getMe()
      login(userRes.data, tokens)

      navigate('/dashboard')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } }
      setError(error.response?.data?.detail || 'Ошибка регистрации')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-bg blob-1" />
        <div className="blob-bg blob-2" />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 grid-pattern opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <Card variant="glass" padding="lg" className="border-dark-500/50">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex flex-col items-center gap-4 group">
              <motion.div
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.5 }}
                className="w-16 h-16 bg-gradient-to-br from-accent-500 to-amber-500 rounded-2xl flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-shadow"
              >
                <Flame className="text-white" size={32} />
              </motion.div>
              <span className="text-2xl font-bold gradient-text">Delaem</span>
            </Link>
            <h1 className="text-2xl font-bold text-white mt-6">Создать аккаунт</h1>
            <p className="text-dark-200 mt-2">Присоединяйтесь к Delaem</p>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className={`w-3 h-3 rounded-full transition-all ${step >= 1 ? 'bg-accent-500 shadow-glow-sm' : 'bg-dark-600'}`} />
            <div className={`w-12 h-0.5 transition-all ${step >= 2 ? 'bg-accent-500' : 'bg-dark-600'}`} />
            <div className={`w-3 h-3 rounded-full transition-all ${step >= 2 ? 'bg-accent-500 shadow-glow-sm' : 'bg-dark-600'}`} />
          </div>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <p className="text-center text-dark-200 mb-6">Выберите тип аккаунта</p>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setRole('worker')
                    setStep(2)
                  }}
                  className="w-full p-6 bg-dark-700/50 border-2 border-dark-500 rounded-2xl hover:border-accent-500/50 hover:bg-dark-700 transition-all group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-accent-500 to-amber-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-glow-sm group-hover:shadow-glow transition-shadow">
                    <User className="text-white" size={28} />
                  </div>
                  <h3 className="font-semibold text-lg text-white">Я ищу работу</h3>
                  <p className="text-dark-300 text-sm mt-1">Создайте резюме и найдите работу мечты</p>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setRole('employer')
                    setStep(2)
                  }}
                  className="w-full p-6 bg-dark-700/50 border-2 border-dark-500 rounded-2xl hover:border-amber-500/50 hover:bg-dark-700 transition-all group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-accent-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-glow-sm group-hover:shadow-glow transition-shadow">
                    <Briefcase className="text-white" size={28} />
                  </div>
                  <h3 className="font-semibold text-lg text-white">Я работодатель</h3>
                  <p className="text-dark-300 text-sm mt-1">Найдите идеальных сотрудников</p>
                </motion.button>
              </motion.div>
            ) : (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* Role badge */}
                <div className="flex justify-center mb-2">
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${
                    role === 'worker'
                      ? 'bg-accent-500/10 text-accent-400 border-accent-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}>
                    {role === 'worker' ? <User size={16} /> : <Briefcase size={16} />}
                    {role === 'worker' ? 'Соискатель' : 'Работодатель'}
                  </span>
                </div>

                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
                    <Input
                      name="first_name"
                      placeholder="Имя"
                      value={formData.first_name}
                      onChange={handleChange}
                      className="pl-12"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      name="last_name"
                      placeholder="Фамилия"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {role === 'employer' && (
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
                    <Input
                      name="company_name"
                      placeholder="Название компании"
                      value={formData.company_name}
                      onChange={handleChange}
                      className="pl-12"
                      required
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
                  <Input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-12"
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Пароль"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-12 pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-300 hover:text-dark-100 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-danger-500/10 border border-danger-500/30 text-danger-400 rounded-xl text-sm flex items-center gap-2"
                  >
                    <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {error}
                  </motion.div>
                )}

                <div className="flex gap-3">
                  <Button type="button" variant="secondary" onClick={() => setStep(1)} className="flex-1">
                    <ArrowLeft className="mr-2" size={18} />
                    Назад
                  </Button>
                  <Button type="submit" className="flex-1" isLoading={isLoading}>
                    Создать
                    <ArrowRight className="ml-2" size={18} />
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-8 text-center">
            <p className="text-dark-200">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-accent-400 font-medium hover:text-accent-300 transition-colors">
                Войти
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
