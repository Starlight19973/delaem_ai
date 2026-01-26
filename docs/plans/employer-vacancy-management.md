# Управление вакансиями для работодателя

> Статус: **Планируется**
> Приоритет: **Критичный** — без этого employer не может полноценно пользоваться платформой

---

## Проблема

Backend полностью готов: CRUD-эндпоинты вакансий, модели, схемы, защита через `get_current_employer`. Но на фронтенде **отсутствует весь UI для работодателя**:

- Нет страницы создания вакансии
- Нет списка своих вакансий
- Нет редактирования / удаления / деактивации вакансий
- Нет управления профилем компании (company_name, description, website)
- API-клиент использует `object` вместо типизированных данных
- При регистрации не передаются company_description и company_website

---

## Текущее состояние

### Backend (готов)

| Эндпоинт | Метод | Описание | Защита |
|----------|-------|----------|--------|
| `/api/v1/vacancies/` | `POST` | Создать вакансию | `get_current_employer` |
| `/api/v1/vacancies/my` | `GET` | Мои вакансии | `get_current_employer` |
| `/api/v1/vacancies/` | `GET` | Все вакансии (с фильтрами) | `get_current_user` |
| `/api/v1/vacancies/{id}` | `GET` | Одна вакансия | `get_current_user` |
| `/api/v1/vacancies/{id}` | `PUT` | Обновить вакансию | `get_current_employer` |
| `/api/v1/vacancies/{id}` | `DELETE` | Удалить вакансию | `get_current_employer` |

**Модель Vacancy:** title, description, salary_min, salary_max, employment_type, experience_required, city, is_active, requirements[]

**VacancyRequirement:** skill_name, is_required, min_level

**Pydantic-схемы:** `VacancyCreate`, `VacancyUpdate`, `VacancyResponse`, `VacancyRequirementCreate`, `VacancyRequirementResponse` — всё готово.

### Frontend (не реализован)

- `DashboardPage` — есть кнопка «Добавить вакансию» → ведёт на `/profile`
- `ProfilePage` — работает только для worker (резюме), employer-функционала нет
- `vacanciesApi` — методы есть, но типизация `object`
- `types/index.ts` — `Vacancy` и `VacancyRequirement` есть, нет `VacancyCreate`

---

## План реализации

### Этап 1. Типы и API-клиент

**Файл:** `frontend/src/types/index.ts`

Добавить:
```typescript
export interface VacancyRequirementCreate {
  skill_name: string
  is_required: boolean
  min_level?: string
}

export interface VacancyCreate {
  title: string
  description: string
  salary_min?: number
  salary_max?: number
  employment_type?: string
  experience_required?: number
  city?: string
  requirements?: VacancyRequirementCreate[]
}

export interface VacancyUpdate extends Partial<VacancyCreate> {
  is_active?: boolean
}
```

**Файл:** `frontend/src/services/api.ts`

Заменить типизацию `object` → `VacancyCreate` / `VacancyUpdate`:
```typescript
export const vacanciesApi = {
  getMyVacancies: () => api.get<Vacancy[]>('/vacancies/my'),
  createVacancy: (data: VacancyCreate) => api.post<Vacancy>('/vacancies/', data),
  updateVacancy: (id: number, data: VacancyUpdate) => api.put<Vacancy>(`/vacancies/${id}`, data),
  deleteVacancy: (id: number) => api.delete(`/vacancies/${id}`),
  getVacancies: (params?: { skip?: number; limit?: number; city?: string; employment_type?: string }) =>
    api.get<Vacancy[]>('/vacancies/', { params }),
  getVacancy: (id: number) => api.get<Vacancy>(`/vacancies/${id}`),
}
```

---

### Этап 2. Профиль работодателя на ProfilePage

**Файл:** `frontend/src/pages/ProfilePage.tsx`

Сейчас ProfilePage обслуживает только worker. Нужно добавить ветку для employer.

**Что показать работодателю на ProfilePage:**

1. **Карточка компании** (редактируемая)
   - company_name (название)
   - company_description (описание)
   - company_website (сайт)
   - Город, контакты (уже есть через UserUpdate)
   - Кнопка «Сохранить»

2. **Список вакансий** (ниже карточки компании)
   - Таблица/карточки своих вакансий
   - Для каждой: название, город, статус (активна/неактивна), дата создания
   - Кнопки: «Редактировать», «Деактивировать/Активировать», «Удалить»
   - Кнопка «Создать вакансию» → открывает модалку или отдельную страницу

**Архитектурное решение:**

Не создавать отдельную страницу `/vacancies/create`. Вместо этого:
- Список вакансий на ProfilePage
- Создание/редактирование — в модальном окне (или раскрывающейся форме)

Причина: меньше страниц, всё управление компанией в одном месте (аналог «Кабинет работодателя»).

---

### Этап 3. Форма создания/редактирования вакансии

**Компонент:** `frontend/src/components/VacancyForm.tsx` (новый)

Переиспользуемая форма для создания и редактирования.

**Поля формы:**

| Поле | Тип | Обязательное | Описание |
|------|-----|-------------|----------|
| title | text | Да | Название вакансии |
| description | textarea | Да | Описание вакансии |
| city | text | Нет | Город |
| employment_type | select | Нет | Тип занятости (full_time, part_time, project, internship) |
| experience_required | number | Нет | Требуемый опыт (лет), default 0 |
| salary_min | number | Нет | Зарплата от |
| salary_max | number | Нет | Зарплата до |
| requirements | dynamic list | Нет | Список навыков (skill_name + is_required) |

**Навыки (requirements):**
- Динамическое добавление/удаление
- Каждый навык: `skill_name` (текст) + `is_required` (чекбокс «Обязательный»)
- Кнопка «+ Добавить навык»

**UI паттерн:**
- Модальное окно (fullscreen на мобильных)
- Два режима: создание (пустая форма) и редактирование (предзаполненная)
- Props: `vacancy?: Vacancy` (если передана → режим редактирования)
- Callbacks: `onSave`, `onCancel`

---

### Этап 4. Список вакансий на ProfilePage

**Секция на ProfilePage для employer:**

```
┌─────────────────────────────────────┐
│  Профиль компании                   │
│  [Название]  [Описание]  [Сайт]     │
│  [Город]  [Контакты]                │
│               [Сохранить]           │
├─────────────────────────────────────┤
│  Мои вакансии            [+ Создать]│
│                                     │
│  ┌─────────────────────────────┐    │
│  │ Senior Frontend Developer   │    │
│  │ Москва · Полная занятость   │    │
│  │ ● Активна  · 15 янв 2025   │    │
│  │ [Редактировать] [Деактив.]  │    │
│  └─────────────────────────────┘    │
│                                     │
│  ┌─────────────────────────────┐    │
│  │ Product Manager             │    │
│  │ Удалённо · Проектная работа │    │
│  │ ○ Неактивна · 10 дек 2024  │    │
│  │ [Редактировать] [Активир.]  │    │
│  │ [Удалить]                   │    │
│  └─────────────────────────────┘    │
│                                     │
│  Пустое состояние:                  │
│  "Вы ещё не создали ни одной        │
│   вакансии. Создайте первую!"       │
│  [Создать вакансию]                 │
└─────────────────────────────────────┘
```

**Состояния:**
- Загрузка (скелетоны)
- Пусто (мотивация создать первую вакансию)
- Список вакансий с действиями

---

### Этап 5. Действия с вакансиями

**Создание:**
1. Нажатие «+ Создать» → открывается `VacancyForm` в модалке
2. Заполнение полей
3. Отправка `vacanciesApi.createVacancy(data)`
4. Обновление списка
5. Уведомление «Вакансия создана»

**Редактирование:**
1. Нажатие «Редактировать» на карточке вакансии
2. Открывается `VacancyForm` с предзаполненными данными
3. Изменение полей
4. Отправка `vacanciesApi.updateVacancy(id, data)`
5. Обновление карточки в списке

**Деактивация / Активация:**
1. Нажатие «Деактивировать» / «Активировать»
2. Подтверждение (опционально)
3. Отправка `vacanciesApi.updateVacancy(id, { is_active: false/true })`
4. Обновление статуса в карточке
5. Деактивированная вакансия не появляется в ленте свайпов

**Удаление:**
1. Нажатие «Удалить»
2. Подтверждение через диалог «Вы уверены? Это действие нельзя отменить»
3. Отправка `vacanciesApi.deleteVacancy(id)`
4. Удаление из списка
5. Уведомление «Вакансия удалена»

---

### Этап 6. Backend — русификация ошибок вакансий

**Файл:** `backend/app/api/v1/endpoints/vacancies.py`

Текущие ошибки на английском:
```
"Vacancy not found" → "Вакансия не найдена"
"Not authorized to update this vacancy" → "У вас нет прав на редактирование этой вакансии"
"Not authorized to delete this vacancy" → "У вас нет прав на удаление этой вакансии"
```

---

## Файлы для изменения

| Файл | Действие |
|------|----------|
| `frontend/src/types/index.ts` | Добавить VacancyCreate, VacancyUpdate, VacancyRequirementCreate |
| `frontend/src/services/api.ts` | Типизировать vacanciesApi |
| `frontend/src/components/VacancyForm.tsx` | **Новый** — форма создания/редактирования |
| `frontend/src/pages/ProfilePage.tsx` | Добавить ветку employer: профиль компании + список вакансий |
| `backend/app/api/v1/endpoints/vacancies.py` | Русифицировать ошибки |

---

## Принципы реализации

1. **Backend-first** — вся логика на бэке, фронт только отображает (включая ошибки)
2. **Ошибки на русском** — бэкенд возвращает понятные сообщения, фронт показывает as-is
3. **Зарплата опциональна** — если не указана, не отображается
4. **Единое место управления** — профиль компании и вакансии на одной странице (ProfilePage)
5. **Модальные формы** — создание/редактирование вакансии в модалке, без отдельной страницы
6. **Мобильная адаптация** — модалка full-screen на мобильных устройствах

---

## Проверка

1. `npm run build` — проверка TypeScript
2. Ручная проверка:
   - Зарегистрировать employer
   - Перейти в профиль → видна карточка компании
   - Отредактировать company_name, description, website → сохранить
   - Нажать «Создать вакансию» → заполнить форму → сохранить
   - Вакансия появилась в списке
   - Нажать «Редактировать» → изменить данные → сохранить
   - Нажать «Деактивировать» → вакансия помечена как неактивная
   - Нажать «Удалить» → подтвердить → вакансия удалена
   - Зарегистрировать worker → создать резюме → перейти в свайп → видна вакансия employer'а
