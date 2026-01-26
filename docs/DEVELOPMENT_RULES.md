# Правила разработки проекта Delaem

> Этот документ содержит обязательные правила разработки. Claude Code и все разработчики должны следовать этим принципам.

## Главный принцип: Backend-First Architecture

**Вся бизнес-логика, работа с данными и обработка ошибок выполняются на бэкенде. Фронтенд — это слой отображения.**

---

## Backend (FastAPI + PostgreSQL + Redis)

### Обязанности бэкенда:

| Задача | Описание |
|--------|----------|
| **CRUD операции** | Все операции с базой данных через SQLAlchemy |
| **Валидация** | Pydantic схемы для входящих данных |
| **Бизнес-логика** | Матчинг, расчёты совместимости, проверки |
| **Аутентификация** | JWT токены, проверка прав доступа |
| **Обработка ошибок** | HTTPException с понятными сообщениями |

### Правила обработки ошибок:

```python
from fastapi import HTTPException, status

# ✅ ПРАВИЛЬНО: понятное сообщение на русском
raise HTTPException(
    status_code=status.HTTP_400_BAD_REQUEST,
    detail="У вас уже есть резюме. Используйте обновление."
)

raise HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Резюме не найдено. Сначала создайте резюме."
)

raise HTTPException(
    status_code=status.HTTP_403_FORBIDDEN,
    detail="У вас нет прав для выполнения этого действия."
)

# ❌ НЕПРАВИЛЬНО: технические сообщения
raise HTTPException(status_code=400, detail="Validation error")
raise HTTPException(status_code=404, detail="Not found")
```

### Структура API ответов:

```python
# Успешный ответ — данные напрямую
@router.get("/resumes/me", response_model=ResumeResponse)
async def get_my_resume(...):
    return resume  # Pydantic сериализует автоматически

# Ошибка — HTTPException
raise HTTPException(status_code=404, detail="Сообщение для пользователя")
```

### Валидация в Pydantic схемах:

```python
from pydantic import BaseModel, EmailStr, Field, field_validator

class ResumeCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    desired_salary_min: Optional[int] = Field(None, ge=0)

    @field_validator('title')
    @classmethod
    def title_not_empty(cls, v):
        if not v.strip():
            raise ValueError('Название резюме не может быть пустым')
        return v.strip()
```

---

## Frontend (React + TypeScript)

### Обязанности фронтенда:

| Задача | Описание |
|--------|----------|
| **Отображение данных** | Рендеринг данных из API |
| **UI/UX** | Интерфейс, анимации, адаптивность |
| **Формы** | Сбор данных, базовая валидация для UX |
| **Состояние** | Zustand для глобального состояния |
| **Показ ошибок** | Отображение сообщений от API |

### API клиент с обработкой ошибок:

```typescript
// services/api.ts

// Response interceptor — обработка ошибок
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    // Формируем понятное сообщение об ошибке
    const message = error.response?.data?.detail || 'Произошла ошибка. Попробуйте позже.'
    return Promise.reject({
      message,
      status: error.response?.status,
      original: error
    })
  }
)
```

### Использование в компонентах:

```typescript
// ✅ ПРАВИЛЬНО: показываем ошибку от API
const handleSubmit = async () => {
  setLoading(true)
  setError(null)
  try {
    await resumesApi.createResume(data)
    setSuccess('Резюме создано!')
  } catch (err: any) {
    // err.message уже содержит понятное сообщение от бэкенда
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

// ❌ НЕПРАВИЛЬНО: придумывать сообщения на фронте
catch (err) {
  if (err.status === 400) {
    setError('Что-то пошло не так')  // НЕ ДЕЛАТЬ ТАК
  }
}
```

### Валидация на фронте (только для UX):

```typescript
// ✅ Базовая валидация для улучшения UX (не заменяет бэкенд!)
<Input
  required
  minLength={3}
  value={title}
  onChange={(e) => setTitle(e.target.value)}
/>

// Основная валидация — на бэкенде через Pydantic
```

---

## Поток данных

```
┌─────────────────┐     HTTP Request      ┌─────────────────┐
│                 │ ──────────────────────▶│                 │
│    Frontend     │                        │     Backend     │
│  (React + TS)   │                        │    (FastAPI)    │
│                 │ ◀──────────────────────│                 │
└─────────────────┘   JSON Response        └────────┬────────┘
                      или HTTPException             │
                                                    │
                                           ┌────────▼────────┐
                                           │   PostgreSQL    │
                                           │   (SQLAlchemy)  │
                                           └─────────────────┘
```

### Пример полного цикла:

1. **Пользователь** заполняет форму на фронте
2. **Frontend** отправляет POST запрос с данными
3. **Backend** валидирует данные (Pydantic)
4. **Backend** выполняет бизнес-логику (проверки, расчёты)
5. **Backend** сохраняет в БД (SQLAlchemy)
6. **Backend** возвращает результат или HTTPException
7. **Frontend** показывает результат или ошибку

---

## Чек-лист при добавлении нового функционала

### Backend:
- [ ] Создана/обновлена SQLAlchemy модель
- [ ] Созданы Pydantic схемы (Create, Update, Response)
- [ ] Создан API endpoint с правильными HTTP методами
- [ ] Добавлена валидация в схемах
- [ ] Ошибки возвращаются с понятными сообщениями на русском
- [ ] Добавлены проверки авторизации (Depends)

### Frontend:
- [ ] Добавлен метод в API клиент (services/api.ts)
- [ ] Добавлены TypeScript типы (types/index.ts)
- [ ] Компонент использует try/catch с показом ошибок
- [ ] Есть состояния loading, error, success
- [ ] UI корректно отображает все состояния

---

## Антипаттерны (НЕ ДЕЛАТЬ)

### ❌ Бизнес-логика на фронте:
```typescript
// НЕПРАВИЛЬНО: расчёт на фронте
const matchScore = calculateCompatibility(resume, vacancy)

// ПРАВИЛЬНО: получить с бэкенда
const { compatibility_score } = await matchesApi.getMatch(id)
```

### ❌ Хардкод сообщений об ошибках:
```typescript
// НЕПРАВИЛЬНО
if (error.status === 400) {
  setError('Резюме уже существует')  // Откуда вы это знаете?
}

// ПРАВИЛЬНО
setError(error.message)  // Сообщение от бэкенда
```

### ❌ Прямые запросы к БД без API:
```typescript
// НЕПРАВИЛЬНО: прямой доступ к данным
localStorage.setItem('resume', JSON.stringify(data))

// ПРАВИЛЬНО: через API
await resumesApi.updateResume(data)
```

---

## Примеры кода

### Создание нового endpoint (Backend):

```python
# backend/app/api/v1/endpoints/example.py

@router.post("/", response_model=ExampleResponse, status_code=status.HTTP_201_CREATED)
async def create_example(
    data: ExampleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Создание примера"""
    # Проверка прав
    if current_user.role != 'admin':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Только администратор может создавать примеры"
        )

    # Проверка уникальности
    existing = await db.execute(select(Example).where(Example.name == data.name))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пример с таким названием уже существует"
        )

    # Создание
    example = Example(**data.model_dump(), user_id=current_user.id)
    db.add(example)
    await db.commit()
    await db.refresh(example)

    return example
```

### Использование на фронте:

```typescript
// frontend/src/pages/ExamplePage.tsx

const [loading, setLoading] = useState(false)
const [error, setError] = useState<string | null>(null)
const [success, setSuccess] = useState<string | null>(null)

const handleCreate = async () => {
  setLoading(true)
  setError(null)
  setSuccess(null)

  try {
    await exampleApi.create(formData)
    setSuccess('Пример успешно создан!')
    // Обновить данные
    await loadData()
  } catch (err: any) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

// В JSX:
{error && <Alert variant="error">{error}</Alert>}
{success && <Alert variant="success">{success}</Alert>}
<Button onClick={handleCreate} isLoading={loading}>
  Создать
</Button>
```

---

## Резюме

1. **Backend = источник истины** — все данные и логика
2. **Frontend = отображение** — UI и взаимодействие с пользователем
3. **Ошибки на русском** — понятные сообщения для пользователей
4. **Валидация на бэке** — Pydantic схемы
5. **Типизация везде** — TypeScript + Pydantic
