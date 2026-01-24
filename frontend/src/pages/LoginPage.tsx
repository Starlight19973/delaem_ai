import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowRight, Flame, Eye, EyeOff } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import { useAuthStore } from '../store/authStore'
import { authApi, usersApi } from '../services/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const tokenRes = await authApi.login(email, password)
      const tokens = tokenRes.data

      useAuthStore.setState({ tokens })

      const userRes = await usersApi.getMe()
      login(userRes.data, tokens)

      navigate('/dashboard')
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } }
      setError(error.response?.data?.detail || 'Ошибка входа')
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
            <h1 className="text-2xl font-bold text-white mt-6">Добро пожаловать!</h1>
            <p className="text-dark-200 mt-2">Войдите в свой аккаунт</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-12"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-300 z-10" size={20} />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-12 pr-12"
                required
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

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Войти
              <ArrowRight className="ml-2" size={18} />
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dark-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-dark-800 text-dark-300">или</span>
            </div>
          </div>

          {/* Social Login */}
          <div className="space-y-3">
            {/* Yandex ID */}
            <button className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white hover:bg-[#FC3F1D]/10 hover:border-[#FC3F1D]/50 transition-all duration-300 group">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M13.32 7.67H12.1c-1.58 0-2.41.83-2.41 2.06 0 1.39.59 2.12 1.8 2.97l.99.7-2.91 4.6H7l2.56-4.03c-1.56-1.12-2.47-2.32-2.47-4.17 0-2.5 1.74-4.13 4.92-4.13h3.76V21h-2.45V7.67z" fill="currentColor"/>
              </svg>
              <span>Войти через Яндекс</span>
            </button>

            {/* VK ID */}
            <button className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white hover:bg-[#0077FF]/10 hover:border-[#0077FF]/50 transition-all duration-300 group">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.427.132-.427s-.02-1.304.587-1.496c.596-.189 1.362 1.26 2.174 1.817.614.422 1.08.33 1.08.33l2.17-.03s1.135-.07.596-.964c-.044-.073-.314-.661-1.618-1.869-1.366-1.263-1.183-1.058.462-3.242.998-1.328 1.398-2.139 1.273-2.485-.119-.33-.856-.243-.856-.243l-2.441.015s-.181-.025-.316.056c-.131.079-.216.263-.216.263s-.387 1.028-.903 1.903c-1.088 1.843-1.523 1.94-1.7 1.826-.413-.267-.31-1.07-.31-1.64 0-1.783.271-2.526-.527-2.718-.265-.064-.46-.106-1.138-.113-.868-.009-1.603.003-2.018.207-.277.135-.49.438-.36.455.161.02.526.098.72.362.249.34.24 1.104.24 1.104s.143 2.098-.333 2.358c-.328.18-.777-.186-1.74-1.854-.493-.856-.866-1.8-.866-1.8s-.072-.176-.2-.27c-.155-.114-.373-.15-.373-.15l-2.32.015s-.349.01-.477.162c-.113.135-.009.413-.009.413s1.815 4.245 3.868 6.386c1.883 1.963 4.02 1.834 4.02 1.834h.97z" fill="currentColor"/>
              </svg>
              <span>Войти через VK</span>
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-dark-200">
              Нет аккаунта?{' '}
              <Link to="/register" className="text-accent-400 font-medium hover:text-accent-300 transition-colors">
                Зарегистрируйтесь
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
