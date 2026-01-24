import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Plus, Edit2, Trash2, Save, Camera } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import { useAuthStore } from '../store/authStore'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const isWorker = user?.role === 'worker'

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    city: user?.city || '',
  })

  const [skills] = useState(['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Docker'])
  const [experiences] = useState([
    {
      id: 1,
      company: 'Яндекс',
      position: 'Senior Frontend Developer',
      period: '2022 - Настоящее время',
      description: 'Разработка высоконагруженных веб-приложений',
    },
    {
      id: 2,
      company: 'Mail.ru',
      position: 'Frontend Developer',
      period: '2020 - 2022',
      description: 'Разработка интерфейсов для социальных сервисов',
    },
  ])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSave = () => {
    // Save to API
    setIsEditing(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-white">
          {isWorker ? 'Мое резюме' : 'Профиль компании'}
        </h1>
        <p className="text-dark-300 mt-2">
          {isWorker ? 'Управляйте своим резюме и навыками' : 'Управляйте информацией о компании'}
        </p>
      </motion.div>

      <div className="space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card hover={false} variant="glass">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="relative group">
                  <div className="w-32 h-32 bg-gradient-to-br from-accent-500 to-amber-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-glow">
                    {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                  </div>
                  <button className="absolute inset-0 bg-dark-900/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="text-white" size={24} />
                  </button>
                </div>
                <Button variant="secondary" size="sm" className="w-full mt-4">
                  <Edit2 size={16} className="mr-2" />
                  Изменить
                </Button>
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {user?.first_name} {user?.last_name}
                    </h2>
                    <p className="text-dark-300">
                      {isWorker ? 'Senior Frontend Developer' : user?.company_name}
                    </p>
                  </div>
                  <Button
                    variant={isEditing ? 'primary' : 'secondary'}
                    onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  >
                    {isEditing ? (
                      <>
                        <Save size={18} className="mr-2" />
                        Сохранить
                      </>
                    ) : (
                      <>
                        <Edit2 size={18} className="mr-2" />
                        Редактировать
                      </>
                    )}
                  </Button>
                </div>

                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Имя"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                    />
                    <Input
                      label="Фамилия"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                    />
                    <Input
                      label="Телефон"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                    <Input
                      label="Город"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <Mail size={18} className="text-accent-400" />
                      <span className="text-dark-100">{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <Phone size={18} className="text-accent-400" />
                      <span className="text-dark-100">{user?.phone || 'Не указан'}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <MapPin size={18} className="text-accent-400" />
                      <span className="text-dark-100">{user?.city || 'Не указан'}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-dark-700/50 rounded-xl border border-dark-600/50">
                      <User size={18} className="text-accent-400" />
                      <span className="text-dark-100">{isWorker ? 'Соискатель' : 'Работодатель'}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        {isWorker && (
          <>
            {/* Skills */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card hover={false} variant="glass">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Навыки</h3>
                  <Button variant="ghost" size="sm">
                    <Plus size={18} className="mr-2" />
                    Добавить
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <motion.div
                      key={skill}
                      whileHover={{ scale: 1.05 }}
                      className="group"
                    >
                      <Badge variant="primary" className="pr-2 cursor-pointer">
                        {skill}
                        <button className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-accent-300 hover:text-white">
                          <Trash2 size={14} />
                        </button>
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Experience */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card hover={false} variant="glass">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Briefcase size={20} className="text-accent-400" />
                    Опыт работы
                  </h3>
                  <Button variant="ghost" size="sm">
                    <Plus size={18} className="mr-2" />
                    Добавить
                  </Button>
                </div>
                <div className="space-y-6">
                  {experiences.map((exp, index) => (
                    <motion.div
                      key={exp.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="relative pl-6 border-l-2 border-accent-500/50"
                    >
                      <div className="absolute -left-2 top-0 w-4 h-4 bg-accent-500 rounded-full shadow-glow-sm" />
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-white">{exp.position}</h4>
                          <p className="text-accent-400">{exp.company}</p>
                          <p className="text-sm text-dark-400">{exp.period}</p>
                          <p className="text-dark-200 mt-2">{exp.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 hover:text-white transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 hover:text-danger-400 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Education */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card hover={false} variant="glass">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    <GraduationCap size={20} className="text-amber-400" />
                    Образование
                  </h3>
                  <Button variant="ghost" size="sm">
                    <Plus size={18} className="mr-2" />
                    Добавить
                  </Button>
                </div>
                <div className="relative pl-6 border-l-2 border-amber-500/50">
                  <div className="absolute -left-2 top-0 w-4 h-4 bg-amber-500 rounded-full shadow-glow-sm" />
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-white">Магистр компьютерных наук</h4>
                      <p className="text-amber-400">МГУ им. Ломоносова</p>
                      <p className="text-sm text-dark-400">2015 - 2020</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 hover:text-white transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 hover:bg-dark-700 rounded-xl text-dark-400 hover:text-danger-400 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </>
        )}

        {!isWorker && (
          /* Vacancies for Employer */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card hover={false} variant="glass">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Briefcase size={20} className="text-accent-400" />
                  Мои вакансии
                </h3>
                <Button>
                  <Plus size={18} className="mr-2" />
                  Добавить вакансию
                </Button>
              </div>

              <div className="space-y-4">
                {[
                  { title: 'Senior Frontend Developer', applicants: 45, status: 'active' },
                  { title: 'Product Manager', applicants: 32, status: 'active' },
                  { title: 'UX Designer', applicants: 28, status: 'paused' },
                ].map((vacancy, index) => (
                  <motion.div
                    key={vacancy.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-dark-700/50 rounded-xl hover:bg-dark-700 transition-colors border border-dark-600/50 hover:border-accent-500/20 cursor-pointer"
                  >
                    <div>
                      <h4 className="font-medium text-white">{vacancy.title}</h4>
                      <p className="text-sm text-dark-300">{vacancy.applicants} откликов</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={vacancy.status === 'active' ? 'success' : 'secondary'}>
                        {vacancy.status === 'active' ? 'Активна' : 'Приостановлена'}
                      </Badge>
                      <button className="p-2 hover:bg-dark-600 rounded-xl text-dark-400 hover:text-white transition-colors">
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  )
}
