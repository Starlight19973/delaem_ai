import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Plus, Edit2, Trash2, Save } from 'lucide-react'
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
        <h1 className="text-3xl font-bold text-gray-900">
          {isWorker ? 'Мое резюме' : 'Профиль компании'}
        </h1>
        <p className="text-gray-600 mt-2">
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
          <Card hover={false}>
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-32 h-32 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-2xl flex items-center justify-center text-white text-4xl font-bold">
                  {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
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
                    <h2 className="text-2xl font-bold text-gray-900">
                      {user?.first_name} {user?.last_name}
                    </h2>
                    <p className="text-gray-500">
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
                    <div className="flex items-center gap-3 text-gray-600">
                      <Mail size={18} className="text-gray-400" />
                      <span>{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Phone size={18} className="text-gray-400" />
                      <span>{user?.phone || 'Не указан'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <MapPin size={18} className="text-gray-400" />
                      <span>{user?.city || 'Не указан'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <User size={18} className="text-gray-400" />
                      <span>{isWorker ? 'Соискатель' : 'Работодатель'}</span>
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
              <Card hover={false}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">Навыки</h3>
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
                      <Badge variant="primary" className="pr-2">
                        {skill}
                        <button className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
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
              <Card hover={false}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Briefcase size={20} className="text-gray-400" />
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
                      className="relative pl-6 border-l-2 border-primary-200"
                    >
                      <div className="absolute -left-2 top-0 w-4 h-4 bg-primary-500 rounded-full" />
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                          <p className="text-primary-600">{exp.company}</p>
                          <p className="text-sm text-gray-500">{exp.period}</p>
                          <p className="text-gray-600 mt-2">{exp.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600">
                            <Edit2 size={16} />
                          </button>
                          <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-danger-500">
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
              <Card hover={false}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <GraduationCap size={20} className="text-gray-400" />
                    Образование
                  </h3>
                  <Button variant="ghost" size="sm">
                    <Plus size={18} className="mr-2" />
                    Добавить
                  </Button>
                </div>
                <div className="relative pl-6 border-l-2 border-secondary-200">
                  <div className="absolute -left-2 top-0 w-4 h-4 bg-secondary-500 rounded-full" />
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">Магистр компьютерных наук</h4>
                      <p className="text-secondary-600">МГУ им. Ломоносова</p>
                      <p className="text-sm text-gray-500">2015 - 2020</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-danger-500">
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
            <Card hover={false}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <Briefcase size={20} className="text-gray-400" />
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
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900">{vacancy.title}</h4>
                      <p className="text-sm text-gray-500">{vacancy.applicants} откликов</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={vacancy.status === 'active' ? 'success' : 'secondary'}>
                        {vacancy.status === 'active' ? 'Активна' : 'Приостановлена'}
                      </Badge>
                      <button className="p-2 hover:bg-gray-200 rounded-lg text-gray-400">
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
