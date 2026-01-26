import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Plus, Save, Briefcase } from 'lucide-react'
import Button from './ui/Button'
import Input from './ui/Input'
import Card from './ui/Card'
import Badge from './ui/Badge'
import { EMPLOYMENT_TYPE_LABELS } from '../services/api'
import type { Vacancy, VacancyCreate, VacancyRequirementCreate } from '../types'

interface VacancyFormProps {
  vacancy?: Vacancy
  onSave: (data: VacancyCreate) => Promise<void>
  onCancel: () => void
}

export default function VacancyForm({ vacancy, onSave, onCancel }: VacancyFormProps) {
  const isEditing = !!vacancy

  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    employment_type: '',
    experience_required: '0',
    salary_min: '',
    salary_max: '',
  })

  const [requirements, setRequirements] = useState<VacancyRequirementCreate[]>([])
  const [newSkill, setNewSkill] = useState('')
  const [newSkillRequired, setNewSkillRequired] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (vacancy) {
      setForm({
        title: vacancy.title || '',
        description: vacancy.description || '',
        city: vacancy.city || '',
        employment_type: vacancy.employment_type || '',
        experience_required: vacancy.experience_required?.toString() || '0',
        salary_min: vacancy.salary_min?.toString() || '',
        salary_max: vacancy.salary_max?.toString() || '',
      })
      setRequirements(
        vacancy.requirements?.map(r => ({
          skill_name: r.skill_name,
          is_required: r.is_required,
          min_level: r.min_level,
        })) || []
      )
    }
  }, [vacancy])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleAddRequirement = () => {
    const trimmed = newSkill.trim()
    if (trimmed && !requirements.find(r => r.skill_name.toLowerCase() === trimmed.toLowerCase())) {
      setRequirements([...requirements, { skill_name: trimmed, is_required: newSkillRequired }])
      setNewSkill('')
      setNewSkillRequired(true)
    }
  }

  const handleRemoveRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setError('Укажите название вакансии')
      return
    }
    if (!form.description.trim()) {
      setError('Укажите описание вакансии')
      return
    }

    setSaving(true)
    setError(null)

    try {
      const data: VacancyCreate = {
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city.trim() || undefined,
        employment_type: form.employment_type || undefined,
        experience_required: form.experience_required ? parseInt(form.experience_required) : undefined,
        salary_min: form.salary_min ? parseInt(form.salary_min) : undefined,
        salary_max: form.salary_max ? parseInt(form.salary_max) : undefined,
        requirements: requirements.length > 0 ? requirements : undefined,
      }
      await onSave(data)
    } catch (err: any) {
      setError(err.message || 'Ошибка сохранения вакансии')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl mx-4 my-8 md:my-16"
        onClick={(e) => e.stopPropagation()}
      >
        <Card hover={false} variant="default" padding="lg">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-50 rounded-xl flex items-center justify-center">
                <Briefcase className="text-accent-500" size={20} />
              </div>
              <h2 className="text-xl font-bold text-surface-900">
                {isEditing ? 'Редактирование вакансии' : 'Новая вакансия'}
              </h2>
            </div>
            <button onClick={onCancel} className="text-surface-400 hover:text-surface-600 transition-colors">
              <X size={24} />
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-danger-50 border border-danger-200 rounded-xl text-danger-600 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-5">
            {/* Title & City */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Название вакансии *"
                name="title"
                placeholder="Senior Frontend Developer"
                value={form.title}
                onChange={handleChange}
                required
              />
              <Input
                label="Город"
                name="city"
                placeholder="Москва"
                value={form.city}
                onChange={handleChange}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">Описание вакансии *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Опишите обязанности, условия работы, что предлагает компания..."
                rows={5}
                className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 placeholder:text-surface-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 resize-none transition-all duration-200"
              />
            </div>

            {/* Employment type & Experience */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">Тип занятости</label>
                <select
                  name="employment_type"
                  value={form.employment_type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-surface-50 border border-surface-300 rounded-xl text-surface-900 focus:border-accent-500 focus:outline-none"
                >
                  <option value="">Не указан</option>
                  {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Требуемый опыт (лет)"
                name="experience_required"
                type="number"
                min="0"
                placeholder="0"
                value={form.experience_required}
                onChange={handleChange}
              />
            </div>

            {/* Salary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Зарплата от"
                name="salary_min"
                type="number"
                placeholder="150000"
                value={form.salary_min}
                onChange={handleChange}
              />
              <Input
                label="Зарплата до"
                name="salary_max"
                type="number"
                placeholder="250000"
                value={form.salary_max}
                onChange={handleChange}
              />
            </div>

            {/* Requirements */}
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">Требуемые навыки</label>
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Введите навык..."
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddRequirement()
                    }
                  }}
                  className="flex-1"
                />
                <label className="flex items-center gap-2 px-3 py-2 bg-surface-50 border border-surface-300 rounded-xl cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={newSkillRequired}
                    onChange={(e) => setNewSkillRequired(e.target.checked)}
                    className="w-4 h-4 rounded border-surface-300 text-accent-500 focus:ring-accent-500"
                  />
                  <span className="text-sm text-surface-700">Обяз.</span>
                </label>
                <Button onClick={handleAddRequirement}>
                  <Plus size={20} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {requirements.map((req, index) => (
                  <Badge
                    key={index}
                    variant={req.is_required ? 'primary' : 'secondary'}
                    className="pr-2"
                  >
                    {req.skill_name}
                    {req.is_required && <span className="ml-1 text-xs opacity-70">*</span>}
                    <button
                      onClick={() => handleRemoveRequirement(index)}
                      className="ml-2 hover:opacity-70"
                    >
                      <X size={14} />
                    </button>
                  </Badge>
                ))}
                {requirements.length === 0 && (
                  <p className="text-surface-500 text-sm">Добавьте навыки, которые требуются для вакансии</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-surface-200">
            <Button variant="secondary" onClick={onCancel}>
              Отмена
            </Button>
            <Button onClick={handleSubmit} isLoading={saving} glow>
              <Save size={18} className="mr-2" />
              {isEditing ? 'Сохранить' : 'Создать вакансию'}
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}
