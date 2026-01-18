import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Building2, ArrowRight } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import { useAuthStore } from '../store/authStore'
import { authApi, usersApi } from '../services/api'

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState<'worker' | 'employer'>('worker')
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
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob-bg blob-1" />
        <div className="blob-bg blob-2" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">D</span>
              </div>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Создать аккаунт</h1>
            <p className="text-gray-600 mt-2">Присоединяйтесь к Delaem</p>
          </div>

          {step === 1 ? (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <p className="text-center text-gray-600 mb-6">Выберите тип аккаунта</p>
              <button
                onClick={() => {
                  setRole('worker')
                  setStep(2)
                }}
                className="w-full p-6 border-2 border-gray-200 rounded-2xl hover:border-primary-500 hover:bg-primary-50 transition-all group"
              >
                <User className="mx-auto mb-3 text-gray-400 group-hover:text-primary-500" size={40} />
                <h3 className="font-semibold text-lg">Я ищу работу</h3>
                <p className="text-gray-500 text-sm mt-1">Создайте резюме и найдите работу мечты</p>
              </button>
              <button
                onClick={() => {
                  setRole('employer')
                  setStep(2)
                }}
                className="w-full p-6 border-2 border-gray-200 rounded-2xl hover:border-secondary-500 hover:bg-secondary-50 transition-all group"
              >
                <Building2 className="mx-auto mb-3 text-gray-400 group-hover:text-secondary-500" size={40} />
                <h3 className="font-semibold text-lg">Я работодатель</h3>
                <p className="text-gray-500 text-sm mt-1">Найдите идеальных сотрудников</p>
              </button>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <Input
                    name="first_name"
                    placeholder="Имя"
                    value={formData.first_name}
                    onChange={handleChange}
                    className="pl-12"
                    required
                  />
                </div>
                <div className="relative flex-1">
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
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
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
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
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
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <Input
                  type="password"
                  name="password"
                  placeholder="Пароль"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-12"
                  required
                  minLength={6}
                />
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-danger-50 text-danger-600 rounded-lg text-sm"
                >
                  {error}
                </motion.div>
              )}

              <div className="flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setStep(1)} className="flex-1">
                  Назад
                </Button>
                <Button type="submit" className="flex-1" isLoading={isLoading}>
                  Создать
                  <ArrowRight className="ml-2" size={18} />
                </Button>
              </div>
            </motion.form>
          )}

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-primary-600 font-medium hover:underline">
                Войти
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
